import { Play } from 'lucide-react';

const spellingBreakdown = [
  { letter: 'I', phonetic: 'ɪ', sound: 'i' },
  { letter: 'nuhk', phonetic: 'n.ɪkˈ', sound: 'nuhk' },
  { letter: 'spli', phonetic: 'splɪ', sound: 'spli' },
  { letter: 'kuh', phonetic: 'kə', sound: 'kuh' },
];

export default function WordOverview() {
  return (
    <>
      {/* Word Definition */}
      <div className="bg-white rounded-[10px] border-2 border-foreground p-5 min-h-47.5">
        <div className="space-y-7">
          <div className="space-y-1">
            <div className="flex items-end gap-3">
              <h2 className="text-[30px] font-extrabold text-[#FC5832]">INEXPLICABLE</h2>
              <span className="text-sm text-foreground pb-1">/ˌɪn.ɪkˈsplɪ.kə.bl̩/</span>
            </div>
            <p className="text-base font-medium text-black">
              Unable to be explained or understood
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-bold text-black">Examples in a sentence:</p>
            <p className="text-sm font-medium text-black">
              For some inexplicable <span className="underline">reason</span>, he's{' '}
              <span className="underline">decided</span> to{' '}
              <span className="underline">cancel</span> the{' '}
              <span className="underline">project</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Audio Player and Spelling Breakdown Row */}
      <div className="flex gap-5">
        {/* mouth shape gif/animation player + its sound */}
        <div className="bg-white rounded-[10px] border-2 border-black w-40.75 h-40.75 flex items-center justify-center">
        <div className="flex flex-col justify-center items-center gap-2">
          <div className="relative w-28">
            <div className="h-px bg-black"></div>
            <div className="w-1.5 h-1.5 bg-[#FCCC46] rounded-full absolute left-0 -top-[2.5px]"></div>
          </div>
          <div className="flex justify-between w-28 text-[10px]">
            <span>00:00</span>
            <span>00:03</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center hover:bg-[#4a464a] transition-colors">
              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
            </button>
            <button className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center text-white text-[10px] font-semibold hover:bg-[#4a464a] transition-colors">
              0.5x
            </button>
          </div>
        </div>
        </div>

        {/* Spelling Breakdown */}
        <div className="flex-1">
          <div className="bg-white rounded-[10px] border-2 border-black h-40.75 p-4">
            <h3 className="text-[20px] font-bold text-foreground mb-4">
              Spelling Breakdown
            </h3>
            <div className="flex justify-between px-1">
              {spellingBreakdown.map((item, index) => (
                <div key={index} className="flex flex-col items-center gap-2">
                  <div className="flex items-end gap-1">
                    <span className="text-[20px] font-semibold text-black">
                      {item.letter}
                    </span>
                    <span className="text-xs text-gray-400">{item.phonetic}</span>
                  </div>
                  <div className="w-full h-0.5 bg-black"></div>
                  <div className="flex items-center gap-2">
                    <button className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center hover:bg-[#4a464a] transition-colors">
                      <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                    </button>
                    <button className="w-6 h-6 bg-foreground rounded-full flex items-center justify-center text-white text-[10px] font-semibold hover:bg-[#4a464a] transition-colors">
                      0.5x
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Common Mistakes and Difficulty Rate */}
      <div className="flex gap-5">
        <div className="bg-white rounded-[10px] border-2 border-black flex-1 p-5">
          <h3 className="text-[20px] font-bold text-black mb-3">
            Common Mistakes For Indonesian
          </h3>
          <div className="border-t border-black pt-3">
            <p className="text-xs font-medium text-black">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed vitae dui
              rhoncus, dignissim quam ut, eleifend purus. Morbi tempus augue ut lorem
              scelerisque dignissim.
            </p>
          </div>
        </div>
        <div className="bg-white rounded-[10px] border-2 border-black w-32.25 flex flex-col items-center justify-center p-4">
          <p className="text-sm font-bold text-black text-center mb-2">
            Difficulty Rate for Indonesian
          </ p>
          <div className="flex items-end justify-center">
            <span className="text-[45px] font-bold text-[#FC5832] leading-none">7</span>
            <span className="text-[25px] font-semibold text-gray-400 leading-none">
              / 10
            </span>
          </div>
        </div>
      </div>
    </>
  );
}