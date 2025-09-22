import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  MessageCircle,
  Send,
  User,
  LogIn,
  ChevronDown,
  ChevronUp,
  Users,
  Settings
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

const HomePage: React.FC = () => {
  const { user } = useAuthStore();
  const [selectedMode, setSelectedMode] = useState<string>('');
  const [selectedCharacter, setSelectedCharacter] = useState<string>('');
  const [selectedSetting, setSelectedSetting] = useState<string>('');
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{id: string, text: string, isUser: boolean, isTyping?: boolean}>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 打字机效果
  const typeMessage = (text: string, messageId: string) => {
    let index = 0;
    const typingInterval = setInterval(() => {
      if (index < text.length) {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, text: text.substring(0, index + 1), isTyping: true }
            : msg
        ));
        index++;
      } else {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, isTyping: false }
            : msg
        ));
        clearInterval(typingInterval);
        setIsTyping(false);
      }
    }, 30); // 每30ms打一个字
  };

  const storyModes = [
    { 
      id: 'customer_service', 
      name: '监控式客服', 
      emoji: '📞', 
      color: 'bg-green-100 text-green-800 border-green-200',
      description: '恭喜你加入这个牛马项目'
    },
    { 
      id: 'smart_camel_pro', 
      name: '智能小驼pro', 
      emoji: '🤖', 
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      description: 'AI智能客服项目，技术挑战不断'
    }
  ];

  const characters = [
    { id: 'pm_cattle', name: '牛马（PM）', emoji: '🐂', description: '产品经理，夹在各方之间，负责需求管理' },
    { id: 'rd_cattle', name: '牛马（RD）', emoji: '🐴', description: '研发工程师，负责具体技术实现，经常加班' },
    { id: 'po_cattle', name: '牛马（PO）', emoji: '📈', description: '产品运营，负责数据分析和用户增长，经常被KPI压得喘不过气' }
  ];

  const settings = [
    { id: 'qunar', name: 'Qunar', emoji: '🏢', description: '在线旅游平台，牛马集中营' }
  ];

  const handleModeSelect = (modeId: string) => {
    setSelectedMode(modeId);
    setShowOptions(true);
    // 重置其他选择
    setSelectedCharacter('');
    setSelectedSetting('');
  };

  const generateOpeningMessage = async () => {
    if (!selectedMode || !selectedCharacter || !selectedSetting) return;

    try {
      const apiBaseUrl = process.env.REACT_APP_API_URL || 
        (process.env.NODE_ENV === 'production' 
          ? 'https://your-backend-url.herokuapp.com/api' 
          : 'http://localhost:3001/api');
      const response = await fetch(`${apiBaseUrl}/ai/opening`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mode: selectedMode,
          character: selectedCharacter,
          setting: selectedSetting
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('开场白API响应:', data);
        const openingMessage = {
          id: Date.now().toString(),
          text: data.opening,
          isUser: false,
          isTyping: true
        };
        setMessages(prev => [...prev, openingMessage]);
        setIsTyping(true);
        // 启动打字机效果
        typeMessage(data.opening, openingMessage.id);
      } else {
        console.error('开场白API调用失败:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('错误详情:', errorText);
      }
    } catch (error) {
      console.error('生成开场白失败:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    const newMessage = {
      id: Date.now().toString(),
      text: message,
      isUser: true
    };
    
    setMessages(prev => [...prev, newMessage]);
    const userMessage = message;
    setMessage('');
    
    // 调用真实的AI API
    try {
      const apiBaseUrl = process.env.REACT_APP_API_URL || 
        (process.env.NODE_ENV === 'production' 
          ? 'https://your-backend-url.herokuapp.com/api' 
          : 'http://localhost:3001/api');
      const response = await fetch(`${apiBaseUrl}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          mode: selectedMode,
          character: selectedCharacter,
          setting: selectedSetting,
          history: messages
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('聊天API响应:', data);
        const aiResponse = {
          id: (Date.now() + 1).toString(),
          text: data.response || "抱歉，AI暂时无法回应，请稍后再试。",
          isUser: false,
          isTyping: true
        };
        setMessages(prev => [...prev, aiResponse]);
        setIsTyping(true);
        // 启动打字机效果
        typeMessage(data.response || "抱歉，AI暂时无法回应，请稍后再试。", aiResponse.id);
      } else {
        console.error('聊天API调用失败:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('错误详情:', errorText);
        throw new Error(`API调用失败: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('AI API调用失败:', error);
      // 降级到模拟响应
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        text: "这是一个很有趣的想法！让我们继续这个故事吧...",
        isUser: false,
        isTyping: true
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(true);
      // 启动打字机效果
      typeMessage("这是一个很有趣的想法！让我们继续这个故事吧...", aiResponse.id);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 relative">
            {/* 左侧占位，用于平衡布局 */}
            <div className="flex-1"></div>
            
            {/* 居中Logo */}
            <div className="flex items-center justify-center flex-1">
              <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-center">
                Qunar牛马故事
              </span>
            </div>

            {/* 右侧登录按钮 */}
            <div className="flex items-center space-x-2 sm:space-x-3 flex-1 justify-end">
              {user ? (
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <span className="text-gray-600 text-xs sm:text-sm hidden sm:inline">欢迎，{user.username}</span>
                  <Link
                    to="/dashboard"
                    className="text-gray-600 hover:text-blue-600 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:bg-blue-50"
                  >
                    <span className="hidden sm:inline">我的故事</span>
                    <span className="sm:hidden">故事</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center space-x-1 sm:space-x-2 text-gray-600 hover:text-blue-600 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:bg-blue-50"
                  >
                    <User className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">个人中心</span>
                    <span className="sm:hidden">个人</span>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <Link
                    to="/login"
                    className="flex items-center space-x-1 sm:space-x-2 text-gray-600 hover:text-blue-600 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:bg-blue-50"
                  >
                    <LogIn className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>登录</span>
                  </Link>
                  <Link
                    to="/register"
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-sm"
                  >
                    注册
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <div className="h-[calc(100vh-4rem)] flex">
        {/* 左侧：故事模式选择 */}
        <div className="w-80 bg-white/70 backdrop-blur-sm border-r border-gray-200 p-6 overflow-y-auto">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">选择故事模式</h2>
          <p className="text-gray-600 mb-6">选择一个你感兴趣的故事类型开始你的冒险</p>
              
          <div className="space-y-3">
            {storyModes.map((mode) => (
              <div key={mode.id}>
                <button
                  onClick={() => handleModeSelect(mode.id)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    selectedMode === mode.id
                      ? `${mode.color} border-current shadow-md`
                      : 'bg-white/50 border-gray-200 hover:bg-white/80 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{mode.emoji}</span>
                      <div>
                        <div className="font-medium text-gray-900">{mode.name}</div>
                        <div className="text-sm text-gray-600">{mode.description}</div>
                      </div>
                    </div>
                    {selectedMode === mode.id && (
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-600 font-medium">已选择</span>
                        {showOptions ? (
                          <ChevronUp className="h-4 w-4 text-gray-600" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-600" />
                        )}
                      </div>
                    )}
                  </div>
                </button>

                {/* 展开的选项 */}
                {selectedMode === mode.id && showOptions && (
                  <div className="mt-4 ml-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                    {/* 角色选择 */}
                    <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                      <div className="flex items-center space-x-2 mb-3">
                        <Users className="h-4 w-4 text-gray-600" />
                        <h4 className="font-medium text-gray-900">选择角色</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {characters.map((character) => (
                          <button
                            key={character.id}
                            onClick={() => setSelectedCharacter(character.id)}
                            className={`p-3 rounded-lg border text-left transition-all duration-200 ${
                              selectedCharacter === character.id
                                ? 'bg-blue-100 border-blue-300 text-blue-800 shadow-sm'
                                : 'bg-white/80 border-gray-200 hover:bg-white hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <span className="text-lg">{character.emoji}</span>
                              <div>
                                <div className="font-medium text-sm">{character.name}</div>
                                <div className="text-xs text-gray-600">{character.description}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 设定选择 */}
                    <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                      <div className="flex items-center space-x-2 mb-3">
                        <Settings className="h-4 w-4 text-gray-600" />
                        <h4 className="font-medium text-gray-900">选择设定</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {settings.map((setting) => (
                          <button
                            key={setting.id}
                            onClick={() => setSelectedSetting(setting.id)}
                            className={`p-3 rounded-lg border text-left transition-all duration-200 ${
                              selectedSetting === setting.id
                                ? 'bg-purple-100 border-purple-300 text-purple-800 shadow-sm'
                                : 'bg-white/80 border-gray-200 hover:bg-white hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <span className="text-lg">{setting.emoji}</span>
                              <div>
                                <div className="font-medium text-sm">{setting.name}</div>
                                <div className="text-xs text-gray-600">{setting.description}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 开始按钮 */}
                    <div className="pt-2">
                      <button
                        onClick={async () => {
                          setShowOptions(false);
                          await generateOpeningMessage();
                        }}
                        disabled={!selectedCharacter || !selectedSetting}
                        className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-sm"
                      >
                        {selectedCharacter && selectedSetting ? '开始故事' : '请完成角色和设定选择'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 右侧：对话区域 */}
        <div className="flex-1 flex flex-col bg-white/70 backdrop-blur-sm">
          {/* 对话头部 */}
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">
              {selectedMode ? `与AI一起创作${storyModes.find(m => m.id === selectedMode)?.name}` : '选择故事模式开始对话'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {selectedMode ? '开始你的故事冒险吧！' : '请先选择一个故事模式'}
            </p>
            {selectedMode && selectedCharacter && selectedSetting && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border border-blue-200">
                  {storyModes.find(m => m.id === selectedMode)?.emoji} {storyModes.find(m => m.id === selectedMode)?.name}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 border border-purple-200">
                  {characters.find(c => c.id === selectedCharacter)?.emoji} {characters.find(c => c.id === selectedCharacter)?.name}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-200">
                  {settings.find(s => s.id === selectedSetting)?.emoji} {settings.find(s => s.id === selectedSetting)?.name}
                </span>
              </div>
            )}
          </div>

          {/* 消息区域 */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">还没有消息，开始你的故事吧！</p>
                <p className="text-sm mt-2">选择一个故事模式，然后开始与AI对话</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      msg.isUser
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm'
                        : 'bg-white/80 text-gray-900 border border-gray-200 shadow-sm'
                    }`}
                  >
                    {msg.text}
                    {msg.isTyping && (
                      <span className="inline-block w-2 h-4 bg-current ml-1 animate-pulse">|</span>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 - 吸底 */}
          <div className="p-6 border-t border-gray-100 bg-white/90 backdrop-blur-sm">
            <div className="flex space-x-3">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  !selectedMode ? "请先选择故事模式" :
                  !selectedCharacter ? "请选择角色" :
                  !selectedSetting ? "请选择设定" :
                  "输入你的想法..."
                }
                disabled={!selectedMode || !selectedCharacter || !selectedSetting || isTyping}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed bg-white/80 backdrop-blur-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={!message.trim() || !selectedMode || !selectedCharacter || !selectedSetting || isTyping}
                className="px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;