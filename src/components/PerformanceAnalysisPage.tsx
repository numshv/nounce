const performanceBreakdown = [
  { letter: 'I', phonetic: 'ɪ', feedback: 'Perfect!', color: 'text-green-600' },
  { letter: 'nuhk', phonetic: 'n.ɪkˈ', feedback: 'Great :)', color: 'text-yellow-500' },
  { letter: 'spli', phonetic: 'splɪ', feedback: 'Poor :(', color: 'text-red-500' },
  { letter: 'kuh', phonetic: 'kə', feedback: 'Perfect!', color: 'text-green-600' },
];

export default function PerformanceAnalysis() {
  return (
    <>

      {/* Your Spelling Breakdown */}
      <div className="bg-white rounded-[10px] border-2 border-black p-5">
        <div className="flex items-center gap-1 mb-4">
          <img src="/redflower.svg" />
          <h3 className="text-[20px] font-bold text-foreground ml-1">
            Your Spelling Breakdown
          </h3>
        </div>
        <div className="flex justify-between px-1">
          {performanceBreakdown.map((item, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <div className="flex items-end gap-1">
                <span className={`text-[20px] font-semibold ${item.color}`}>
                  {item.letter}
                </span>
                <span className="text-xs text-gray-400">{item.phonetic}</span>
              </div>
              <div className="w-full h-0.5 bg-black"></div>
              <span className="text-sm font-semibold text-black">{item.feedback}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Left side / Score Cards */}
      <div className="flex flex-row gap-5">
        <div className="-space-y-4 w-[40%]">
          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">Current Score</p>
                <p className="text-[28px] font-extrabold text-green-600">100</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">High Score</p>
                <p className="text-[28px] font-extrabold text-[#FCCC46]">75</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">Avg Score</p>
                <p className="text-[28px] font-extrabold text-[#FC5832]">42</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>
        </div>


        {/* Right side */}
        <div className="flex-1 flex flex-col h-full justify-between gap-5">
          <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1">
            <div className="flex items-center gap-1 mb-3">
              <img src="/redflower.svg" />
              <h3 className="text-[20px] font-bold text-foreground ml-1">
                Waveform Comparison
              </h3>
            </div>
            <div className="flex items-end justify-between h-8 px-1">
              {[17.73, 17.14, 17.13, 16.87, 6.77, 21.16, 14.20, 15.90, 22.45, 22.33, 10.20, 14.04, 8.97, 16.82, 12.29, 10.17, 17.09, 7.52, 25.46, 14.68, 16.34, 20.30, 11.18, 8.11, 17.91, 17.27, 21.24, 25.41, 14.26, 9.65].map((height, index) => (
                <div
                  key={index}
                  className="w-0.75 bg-black"
                  style={{ height: `${height}px` }}
                ></div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1">
            <div className="flex items-center gap-1 mb-3">
              <img src="/redflower.svg" />
              <h3 className="text-[20px] font-bold text-foreground ml-1">
                Speaking Speed
              </h3>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Your speed:</span>
                <span className="text-sm font-bold text-[#FC5832]">2.3s</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Native speed:</span>
                <span className="text-sm font-bold text-green-600">1.8s</span>
              </div>
              <div className="w-full h-px rounded-2xl bg-black"></div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Speed ratio:</span>
                <span className="text-sm font-bold text-[#FCCC46]">78%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendation */}
      <div className="flex flex-row gap-5 h-fit">

        <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1h-fit">
          <h3 className="text-[20px] font-bold text-black mb-3">AI Recommendation</h3>
          <div className="flex items-center gap-4">
            <img src='aibot.svg' />
            <p className="text-xs font-medium text-black">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed vitae dui
              rhoncus, dignissim quam ut, eleifend purus. Morbi tempus augue ut lorem
              scelerisque dignissim.
            </p>
          </div>
        </div>

        {/* Difficulty Rate */}
        <div className="bg-white rounded-[10px] border-2 border-black w-fit flex flex-col items-center justify-center p-4 mx-auto h-full">
          <p className="text-sm text-left font-bold text-black mb-2">
            Pronounciation Consistency
          </p>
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