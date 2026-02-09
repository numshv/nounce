'use client';

import { Play, Mic, X, Square, SkipBack, Pause, SkipForward } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { uploadVideo } from '@/lib/supabase/storage';
import { createAttempt } from '@/lib/supabase/attempts';
import { createClient } from '@/lib/supabase/client';
import WordInput from './WordInput';
import { analyzePerformance, getNativeMetrics } from '@/lib/gemini/performanceAnalysis';
import { getWordFromDB } from '@/lib/supabase/words';
import { trace } from 'console';

interface VideoPlayerProps {
  word: string;
  onRecordingComplete?: (attemptId: string) => void;
  selectedVideoUrl?: string | null;
  selectedAttemptScore?: number | null;
  onWordChange: (word: string) => void;
  userCountry: string;
  accent: string;
}

export default function VideoPlayer({word, onRecordingComplete, selectedVideoUrl, selectedAttemptScore, onWordChange, userCountry, accent}: VideoPlayerProps) {

  const[isRecording, setIsRecording] = useState(false);
  const[isPlaying, setIsPlaying] = useState(false);
  const[hasRecorded, setHasRecorded] = useState(false);
  const[videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const[currentTime, setCurrentTime] = useState(0);
  const[duration, setDuration] = useState(0);
  const[playbackSpeed, setPlaybackSpeed] = useState(1);
  const[isUploading, setIsUploading] = useState(false);
  const[shouldUpload, setShouldUpload] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const supabase = createClient();

  // load selected video from history
  useEffect(() => {
    if(selectedVideoUrl && videoRef.current && !isRecording){

      if(streamRef.current){
        console.log('streamref stopped because video is selected from history')
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      setHasRecorded(true);
      setVideoBlob(null);
      videoRef.current.srcObject=null;
      videoRef.current.src = selectedVideoUrl;
      videoRef.current.load() 
    }
  }, [selectedVideoUrl, isRecording]);

  // update current time

  useEffect(() =>{
    const video = videoRef.current;
    if(!video) return

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);
    const handleEnded  = () => setIsPlaying(false);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);




useEffect(() => {
  // Auto start camera preview when component mounts
  const startCameraPreview = async () => {
    if (!hasRecorded && !isRecording && !selectedVideoUrl) {
      try {
        console.log('Starting camera preview...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false // audio only when recording
        });
        
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          console.log('Camera preview started');
        }
      } catch (err) {
        console.error('Camera preview error:', err);
      }
    }
  };

  console.log('is startcamerapreview');
  startCameraPreview();

  // Cleanup on unmount
  return () => {
    if (streamRef.current && !isRecording && !hasRecorded && !selectedVideoUrl) {
      console.log('Cleaning up camera preview');
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };
}, [hasRecorded, selectedVideoUrl]);


  // keep
  const startRecording = async () => {
    try{
      // setIsRecording(true);
      console.log('Starting recording...');
      // if (streamRef.current && !isRecording) {
      //   console.log('isrecording: ', isRecording, ' ||  streamref.current = ', streamRef.current )
      //   streamRef.current.getTracks().forEach(track => track.stop());
      //   streamRef.current = null;
      // }
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      console.log('Got media stream:', stream);
      streamRef.current = stream;

      if(videoRef.current){
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        console.log('Video playing from stream');
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        console.log('Data available:', e.data.size);
        if(e.data.size > 0){
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log('Recording stopped, chunks:', chunksRef.current.length);
        const blob = new Blob(chunksRef.current, {type: 'video/webm'});
        console.log('Blob created, size:', blob.size);
        setVideoBlob(blob);
        setHasRecorded(true);

        await uploadToSupabase(blob);
      }

      mediaRecorder.start();
      setIsRecording(true);
      console.log('mediarecorder started');
    } catch (err){
      console.error('Error accessing camera/mic: ', err);
      alert('Please allow camera/mic access');
    }
  }

  const uploadToSupabase = async(blob: Blob) => {
    console.log('uploadToSupabase called with blob size:', blob.size);
    setIsUploading(true);

    try{
      const{data: {user}} = await supabase.auth.getUser();

      console.log('User saat upload:', user);
      console.log('User ID:', user?.id);

      if(!user){
        alert('You must be logged in to save recordings');
        return;
      }

      // error here
      console.log('Uploading video...');
      const uploadResult = await uploadVideo(user.id, blob, word);
      console.log('Upload result:', uploadResult);

      if(!uploadResult){
        throw new Error('Failed to upload video');
      }

      console.log('Video uploaded successfully:', uploadResult);

      // get duration
      const videoDuration = await new Promise<number>((resolve) => {
      const videoElement = document.createElement('video');
      videoElement.preload = 'metadata';
      
      videoElement.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoElement.src);
        resolve(videoElement.duration);
      };
      
      videoElement.src = URL.createObjectURL(blob);
    });

    // fix
     const wordData = await getWordFromDB(word, accent); 

     let performanceData = null;

     if(wordData){
      const performance = await analyzePerformance(
        uploadResult.url,
        word,
        accent, 
        userCountry,
        wordData.spelling_breakdown
      );

      if(performance){
        const nativeMetrics = await getNativeMetrics(
          word,
          accent,
          wordData.full_audio_url || undefined
        );

        performance.nativeWaveform = nativeMetrics.waveform;
        performance.nativeSpeed = nativeMetrics.speed;
        performance.speedRatio = Math.round((nativeMetrics.speed / performance.userSpeed) * 100);

        performanceData = performance;
      }
     }

      const attempt = await createAttempt(word, uploadResult.url, videoDuration, performanceData);

      if(!attempt){
        throw new Error('Failed to save attempt');
      }

      // load the uploaded video

      if(videoRef.current){
        videoRef.current.src = uploadResult.url;
        videoRef.current.load();
      }

      // notify parent component

      if(onRecordingComplete){
        onRecordingComplete(attempt.id);
      }

      // TODO: hapus or change it to better way doin it

      alert('Recording saved successfully!');

    } catch(error){
      console.error('Error uploading video:', error);
      alert('Failed to save recording. Please try again.');
    } finally{
      setIsUploading(false);
    }
  }

  // keep
  const stopRecording = () => {
    console.log('stop recording called');
    if(mediaRecorderRef.current && isRecording){
      if(mediaRecorderRef.current.state === 'recording'){
        mediaRecorderRef.current.stop();
        setIsRecording(false);

        if(streamRef.current){
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      }
      
    }
  };

  const cancelRecording = () => {
    console.log('recording cancelled');
    if(mediaRecorderRef.current && isRecording){
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if(streamRef.current){
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      if(videoRef.current){
        videoRef.current.srcObject = null;
        videoRef.current.src = '';
      }

      chunksRef.current = [];
      setVideoBlob(null);
      setHasRecorded(false);
    }
  };

  // keep
  const togglePlayback = () => {
    if(videoRef.current){
      if(isPlaying){
        videoRef.current.pause();
        setIsPlaying(false);
      } else{
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const changeSpeed = () => {
    const speeds = [0.5, 0.75, 1, 1.25, 1.5];
    const currentIdx = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIdx+1) % speeds.length];

    setPlaybackSpeed(nextSpeed);
    if(videoRef.current){
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  const skipForward = () => {
    if(videoRef.current){
      videoRef.current.currentTime = Math.min(
        videoRef.current.currentTime + 0.5,
        duration
      );
    }
  };

  const skipBackward = () => {
    if(videoRef.current){
      videoRef.current.currentTime = Math.max(
        videoRef.current.currentTime - 0.5,
        0
      );
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if(!progressBarRef.current || !videoRef.current) return;

    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX/rect.width;
    videoRef.current.currentTime = percentage + duration;
  }

  // keep
  const resetRecording = async () => {
    console.log('recording got reset');
    setIsRecording(false);
    setIsPlaying(false);
    setHasRecorded(false);
    setVideoBlob(null);
    setCurrentTime(0);
    setDuration(0);
    if(videoRef.current){
      videoRef.current.srcObject = null;
      videoRef.current.src = '';
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera preview error:', err);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time/60);
    const seconds = Math.floor(time%60);

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-white rounded-[20px] border-2 border-foreground relative overflow-hidden aspect-video max-w-full lg:w-132.5">
      {/* Score Badge, janlup tambahin variabel scorenya which bakal passed */}
      {hasRecorded && !isRecording && selectedAttemptScore !== null && selectedAttemptScore !== undefined && (
        <div className="absolute top-0 left-0 w-[90.51px] h-[90.51px] z-10">
          <img src="/score.svg" className="absolute top-4.5 left-4.25" />
          <div className="absolute top-8.25 left-7 text-white text-lg font-extrabold">
            {selectedAttemptScore ?? '--'}
          </div>
          <div className="absolute top-17.75 left-3 text-black text-base font-bold">
             {selectedAttemptScore >= 90 ? 'Perfect!' : 
         selectedAttemptScore >= 75 ? 'Great :)' : 
         selectedAttemptScore >= 50 ? 'Good' : 'Poor :('}
          </div>
        </div>
      ) }

      {/* Word Label, janlup diganti jadi input */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-10">
        <WordInput initialWord={word} onWordChange={onWordChange} />
      </div>

      {/* Video */}
      <video
        ref={videoRef}
        className='w-full h-full object-cover'
        muted={isRecording}
        playsInline
      />

      {/* Uploading/processing Indicator */}
      {isUploading && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
            <p className="text-sm font-semibold">Saving recording...</p>
          </div>
        </div>
      )}

      {/* Close Button */}
      {hasRecorded && !isRecording && (
        <button 
          onClick={resetRecording}
          className="absolute top-3 right-3 rounded-full flex justify-center items-center w-5 h-5 bg-black hover:bg-gray-800 transition-colors z-10"
        >
          <X className="text-white text-xs w-3 h-3"/>
        </button>
      )}

      {/* Progress Bar, janlup ganti with real progress bar */}
      {hasRecorded && !isRecording && (
        <div className="absolute bottom-14 left-6 right-6 z-10">
          <div
            ref={progressBarRef}
            className="relative cursor-pointer"
            onClick={handleProgressClick}
          >
            <div className="h-px bg-black"></div>
            <div
              className="w-1.75 h-1.75 bg-[#FCCC46] rounded-full absolute -top-0.75 transition-all"
              style={{ left: `${progressPercentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      )}

      {/* Play Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">

        {!hasRecorded && !isRecording ? (
          // Record Button
          <button
            onClick={startRecording}
            className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
          >
            <Mic className="w-6 h-6 text-white" />
          </button>
        ) : isRecording ? (
          // Recording Controls
          <>
            <button
              onClick={cancelRecording}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={stopRecording}
              className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
            >
              <Square className="w-6 h-6 text-white" />
            </button>
          </>
        ) : (
          // Playback Controls
          <>
            <button
              onClick={skipBackward}
              className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center hover:bg-[#4a464a] transition-colors"
            >
              <SkipBack className="w-3 h-3 text-white fill-white" />
            </button>
            <button
              onClick={togglePlayback}
              className="w-8 h-8 bg-foreground rounded-full flex items-center justify-center hover:bg-[#4a464a] transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-white fill-white" />
              ) : (
                <Play className="w-4 h-4 text-white fill-white ml-0.5" />
              )}
            </button>
            <button
              onClick={skipForward}
              className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center hover:bg-[#4a464a] transition-colors"
            >
              <SkipForward className="w-3 h-3 text-white fill-white" />
            </button>
            <button
              onClick={changeSpeed}
              className="px-3 py-1 bg-foreground text-white rounded-full text-xs font-semibold hover:bg-[#4a464a] transition-colors"
            >
              {playbackSpeed}x
            </button>
          </>
        )}
      </div>
    </div>
  );
}