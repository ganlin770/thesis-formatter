import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-white p-8">
      {/* Main Thesis Cover */}
      <div className="max-w-4xl mx-auto bg-white" style={{ fontFamily: 'SimSun, serif' }}>
        {/* University Header */}
        <div className="flex items-center justify-center mb-12 pt-8">
          <div className="flex items-center gap-4">
            {/* University Name */}
            <div>
              <div className="text-xl font-bold tracking-wide">江西财经大学现代经济管理学院</div>
              <div className="text-sm font-medium tracking-widest mt-1">College of Modern Economics & Management JUFE</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative px-16">
          {/* Title Section */}
          <div className="flex items-start justify-center mb-16">
            {/* Main vertical title */}
            <div className="flex flex-col items-center text-5xl font-bold leading-tight tracking-wider">
              <div className="mb-2">普</div>
              <div className="mb-2">通</div>
              <div className="mb-2">本</div>
              <div className="mb-2">科</div>
              <div className="mb-2">毕</div>
              <div className="mb-2">业</div>
              <div className="mb-2">论</div>
              <div>文</div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6 mb-16">
            {/* Title field */}
            <div className="relative">
              <div className="flex items-center">
                <span className="text-lg font-medium mr-4">题目：</span>
                <div className="flex-1 border-b border-black pb-1">
                  <span className="text-lg">×××××××××××××</span>
                </div>
              </div>
            </div>

            {/* Student Info Row 1 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <span className="text-lg font-medium mr-4">学生姓名</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××</span>
                </div>
                <span className="text-lg font-medium mx-8">学　号</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××××</span>
                </div>
              </div>
            </div>

            {/* Student Info Row 2 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <span className="text-lg font-medium mr-4">专　　业</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××</span>
                </div>
                <span className="text-lg font-medium mx-8">届　别</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××××</span>
                </div>
              </div>
            </div>

            {/* Student Info Row 3 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <span className="text-lg font-medium mr-4">指导教师</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××</span>
                </div>
                <span className="text-lg font-medium mx-8">职　称</span>
                <div className="border-b border-black pb-1 px-4">
                  <span className="text-lg">××××××</span>
                </div>
              </div>
            </div>
          </div>

          {/* Date Section */}
          <div className="text-center mb-8">
            <div className="text-lg font-medium">
              <span>二○</span>
              <span className="border-b border-black pb-1 px-4 mx-2">　　　</span>
              <span>年</span>
              <span className="border-b border-black pb-1 px-4 mx-2">　　</span>
              <span>月</span>
            </div>
            <div className="text-lg font-medium mt-4">
              <span>第</span>
              <span className="border-b border-black pb-1 px-8 mx-2">　　　　</span>
              <span>稿</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm mt-16">
          <span>35</span>
        </div>
      </div>

      {/* Integrity Commitment Form */}
      <div className="max-w-4xl mx-auto bg-white mt-16 page-break" style={{ fontFamily: 'SimSun, serif' }}>
        {/* Form Header */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4">2、论文（设计）诚信承诺书（样式）</h2>
          <h3 className="text-center text-lg font-bold mb-6">普通本科学生毕业论文（设计）诚信承诺书</h3>
        </div>

        {/* Form Table */}
        <div className="border-2 border-black mb-6">
          {/* First Row */}
          <div className="border-b border-black">
            <div className="flex">
              <div className="w-1/3 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">毕业论文（设计）题目</span>
              </div>
              <div className="flex-1 p-3 min-h-[40px]"></div>
            </div>
          </div>

          {/* Second Row */}
          <div className="border-b border-black">
            <div className="flex">
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">学生姓名</span>
              </div>
              <div className="w-1/6 border-r border-black p-3 min-h-[40px]"></div>
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">学号</span>
              </div>
              <div className="w-1/6 border-r border-black p-3 min-h-[40px]"></div>
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">专　业</span>
              </div>
              <div className="w-1/6 p-3 min-h-[40px]"></div>
            </div>
          </div>

          {/* Third Row */}
          <div className="border-b border-black">
            <div className="flex">
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">指导老师</span>
              </div>
              <div className="w-1/3 border-r border-black p-3 min-h-[40px]"></div>
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">职　称</span>
              </div>
              <div className="w-1/3 p-3 min-h-[40px]"></div>
            </div>
          </div>

          {/* Fourth Row */}
          <div className="border-b border-black">
            <div className="flex">
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">所在系部</span>
              </div>
              <div className="w-1/3 border-r border-black p-3 min-h-[40px]"></div>
              <div className="w-1/6 border-r border-black p-3 bg-gray-50">
                <span className="font-medium">班　级</span>
              </div>
              <div className="w-1/3 p-3 min-h-[40px]"></div>
            </div>
          </div>

          {/* Commitment Title */}
          <div className="border-b border-black">
            <div className="p-6 text-center">
              <h4 className="text-lg font-bold tracking-widest">诚 信 承 诺</h4>
            </div>
          </div>

          {/* Commitment Content */}
          <div className="p-6">
            <div className="mb-4">
              <span className="font-medium">本人慎重承诺和声明：</span>
            </div>
            <div className="leading-7 text-justify indent-8">
              我承诺在毕业论文（设计）活动中遵守学院有关规定，恪守学术规范，在本人的毕业论文中未剽窃、抄袭他人的学术观点、思想和成果，未篡改研究数据，如有违规行为发生，我愿承担一切责任，接受学院的处理。
            </div>
            
            {/* Large blank space for additional content */}
            <div className="min-h-[300px] mt-8"></div>
            
            {/* Signature section */}
            <div className="flex justify-end mt-8">
              <div className="text-right">
                <div className="mb-4">
                  <span>学生（签名）：</span>
                  <span className="inline-block w-32 border-b border-black ml-4"></span>
                </div>
                <div>
                  <span className="inline-block w-16 border-b border-black mr-2"></span>
                  <span>年</span>
                  <span className="inline-block w-12 border-b border-black mx-2"></span>
                  <span>月</span>
                  <span className="inline-block w-12 border-b border-black mx-2"></span>
                  <span>日</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-sm text-gray-600 mt-4">
          <span>承诺书装格内字体均为宋体，字号均为小四号。学生签名和时间必须亲笔签。</span>
        </div>
      </div>
    </div>
  );
}

export default App;