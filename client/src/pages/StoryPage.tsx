import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Send, 
  Save, 
  Settings, 
  ArrowLeft,
  MoreVertical,
  Trash2,
  Share2,
  Download
} from 'lucide-react';
import { useStoryStore } from '../stores/storyStore';
import { StoryHistory } from '../stores/storyStore';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const StoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStory, loading, loadStory, continueStory, deleteStory } = useStoryStore();
  
  const [action, setAction] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (id) {
      loadStory(id);
    }
  }, [id, loadStory]);

  useEffect(() => {
    scrollToBottom();
  }, [currentStory?.content?.history]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      await continueStory(id!, action);
      setAction('');
      toast.success('故事已更新！');
    } catch (error: any) {
      toast.error(error.message || '继续故事失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('确定要删除这个故事吗？此操作无法撤销。')) {
      try {
        await deleteStory(id!);
        toast.success('故事已删除');
        navigate('/library');
      } catch (error: any) {
        toast.error(error.message || '删除失败');
      }
    }
  };

  const renderMessage = (message: StoryHistory, index: number) => {
    const isUser = message.type === 'user';
    const isAI = message.type === 'ai';
    const isSystem = message.type === 'system';

    return (
      <div
        key={index}
        className={`mb-4 ${
          isUser ? 'flex justify-end' : 'flex justify-start'
        }`}
      >
        <div
          className={`max-w-3xl px-4 py-3 rounded-lg ${
            isUser
              ? 'bg-primary-600 text-white'
              : isAI
              ? 'bg-gray-100 text-gray-900'
              : 'bg-yellow-50 text-yellow-900 border border-yellow-200'
          }`}
        >
          <div className="flex items-center mb-1">
            <span className="text-xs font-medium opacity-75">
              {isUser ? '你' : isAI ? 'AI 旁白' : '系统'}
            </span>
            <span className="text-xs opacity-50 ml-2">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <div className="story-text">
            {message.content}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="加载故事中..." />
      </div>
    );
  }

  if (!currentStory) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">故事不存在</h2>
          <button
            onClick={() => navigate('/library')}
            className="text-primary-600 hover:text-primary-700"
          >
            返回故事库
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/library')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                {currentStory.title}
              </h1>
              <p className="text-sm text-gray-500">
                {currentStory.genre} • 最后更新 {new Date(currentStory.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="h-5 w-5 text-gray-600" />
            </button>
            
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreVertical className="h-5 w-5 text-gray-600" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                  <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <Share2 className="h-4 w-4 mr-2" />
                    分享故事
                  </button>
                  <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <Download className="h-4 w-4 mr-2" />
                    导出故事
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    删除故事
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* 故事内容区域 */}
        <div className="flex-1 flex flex-col">
          {/* 消息列表 */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {currentStory.content?.history?.map((message, index) => 
              renderMessage(message, index)
            ) || []}
            
            {isGenerating && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg">
                  <div className="flex items-center">
                    <div className="loading-dots">AI 正在思考</div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="border-t border-gray-200 bg-white p-6">
            <form onSubmit={handleSubmit} className="flex space-x-4">
              <div className="flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  placeholder="输入你的动作或对话..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={isGenerating}
                />
              </div>
              <button
                type="submit"
                disabled={!action.trim() || isGenerating}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isGenerating ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Send className="h-5 w-5 mr-2" />
                    发送
                  </>
                )}
              </button>
            </form>
            
            {/* 快捷动作按钮 */}
            <div className="mt-4 flex flex-wrap gap-2">
              {['查看周围', '向前走', '与NPC对话', '使用物品', '攻击敌人'].map((quickAction) => (
                <button
                  key={quickAction}
                  onClick={() => setAction(quickAction)}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                  disabled={isGenerating}
                >
                  {quickAction}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 设置面板 */}
        {showSettings && (
          <div className="w-80 bg-white border-l border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">故事设置</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  角色设定
                </label>
                <p className="text-sm text-gray-600">
                  {currentStory.content?.character || '未设置'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  故事背景
                </label>
                <p className="text-sm text-gray-600">
                  {currentStory.content?.background || '未设置'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AI 创造力
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  defaultValue={currentStory.settings?.temperature || 0.8}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  数值越高，AI 的创造性越强
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryPage;
