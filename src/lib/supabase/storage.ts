import { createClient } from "./client";

export async function uploadVideo(
    userId: string,
    videoBlob: Blob,
    word: string
): Promise<{url: string; path: string} | null>{
    const supabase = createClient();

    const timestamp = Date.now();
    const filename = `${userId}/${word}-${timestamp}.webm`;

    try{
        const {data, error} = await supabase.storage
            .from('pronounciation-videos')
            .upload(filename, videoBlob,{
                contentType: 'video/webm',
                cacheControl: '3600',
                upsert: false
            })
        
        if(error) throw error;
        
        // get public url

        const {data: {publicUrl}} = supabase.storage
            .from('pronounciation-videos')
            .getPublicUrl(filename);
        
        return{
            url: publicUrl,
            path: filename
        }

    } catch(error) {
        console.log("Error while uploading video: ", error);
        return null
    }
}

export async function deleteVideo(filePath: string): Promise<boolean>{
    const supabase = createClient();

    try{
        const {error}= await supabase.storage
            .from('pronounciation-videos')
            .remove([filePath]);
        
        if(error) throw error;

        return true;

    } catch(error){
        console.log("Error while deleting video: ", error);
        return false;
    }
}