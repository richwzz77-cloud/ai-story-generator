import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  BookOpen, 
  TrendingUp, 
  Clock,
  Star,
  Eye,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { useStoryStore } from '../stores/storyStore';
import { useAuthStore } from '../stores/authStore';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { stories, loading, loadStories } = useStoryStore();

  useEffect(() => {
    loadStories(1, 6);
  }, [loadStories]);

  const genreColors = {
    fantasy: 'bg-purple-100 text-purple-800',
    scifi: 'bg-blue-100 text-blue-800',
    mystery: 'bg-gray-100 text-gray-800',
    horror: 'bg-red-100 text-red-800',
    romance: 'bg-pink-100 text-pink-800',
    adventure: 'bg-green-100 text-green-800'
  };

  const genreNames = {
    fantasy: '奇幻',
    scifi: '科幻',
    mystery: '悬疑',
    horror: '恐怖',
    romance: '浪漫',
    adventure: '冒险'
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-8">
      {/* 欢迎区域 */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          欢迎回来，{user?.username}！
        </h1>
        <p className="text-primary-100 text-lg">
          准备好继续你的故事创作之旅了吗？
        </p>
        
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <Link
            to="/create"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors btn-hover"
          >
            <Plus className="mr-2 h-5 w-5" />
            创建新故事
          </Link>
          <Link
            to="/library"
            className="inline-flex items-center px-6 py-3 bg-primary-700 text-white font-semibold rounded-lg hover:bg-primary-800 transition-colors btn-hover"
          >
            <BookOpen className="mr-2 h-5 w-5" />
            查看我的故事
          </Link>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总故事数</p>
              <p className="text-2xl font-bold text-gray-900">{stories.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">本月创作</p>
              <p className="text-2xl font-bold text-gray-900">
                {stories.filter(story => {
                  const storyDate = new Date(story.createdAt);
                  const now = new Date();
                  return storyDate.getMonth() === now.getMonth() && 
                         storyDate.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总点赞数</p>
              <p className="text-2xl font-bold text-gray-900">
                {stories.reduce((total, story) => total + (story._count?.likes || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 最近故事 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">最近的故事</h2>
            <Link
              to="/library"
              className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
            >
              查看全部
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" text="加载故事中..." />
            </div>
          ) : stories.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">还没有故事</h3>
              <p className="mt-1 text-sm text-gray-500">
                开始创建你的第一个故事吧！
              </p>
              <div className="mt-6">
                <Link
                  to="/create"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  创建故事
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stories.slice(0, 6).map((story) => (
                <div key={story.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {story.title}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${genreColors[story.genre as keyof typeof genreColors]}`}>
                      {genreNames[story.genre as keyof typeof genreNames]}
                    </span>
                  </div>
                  
                  {story.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {story.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatDate(story.updatedAt)}
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {story._count?.likes || 0}
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {story._count?.comments || 0}
                      </div>
                    </div>
                  </div>
                  
                  <Link
                    to={`/story/${story.id}`}
                    className="block w-full text-center py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                  >
                    继续故事
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
