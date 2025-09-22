import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List,
  MoreVertical,
  Edit,
  Trash2,
  Share2,
  Clock,
  Eye,
  MessageCircle,
  Star,
  BookOpen
} from 'lucide-react';
import { useStoryStore } from '../stores/storyStore';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const LibraryPage: React.FC = () => {
  const { stories, loading, loadStories, deleteStory } = useStoryStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  const genres = [
    { value: '', label: '全部类型' },
    { value: 'fantasy', label: '奇幻' },
    { value: 'scifi', label: '科幻' },
    { value: 'mystery', label: '悬疑' },
    { value: 'horror', label: '恐怖' },
    { value: 'romance', label: '浪漫' },
    { value: 'adventure', label: '冒险' }
  ];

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

  const filteredStories = stories.filter(story => {
    const matchesSearch = story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         story.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = !selectedGenre || story.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`确定要删除故事"${title}"吗？此操作无法撤销。`)) {
      try {
        await deleteStory(id);
        toast.success('故事已删除');
      } catch (error: any) {
        toast.error(error.message || '删除失败');
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StoryCard: React.FC<{ story: any; viewMode: 'grid' | 'list' }> = ({ story, viewMode }) => {
    if (viewMode === 'list') {
      return (
        <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{story.title}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${genreColors[story.genre as keyof typeof genreColors]}`}>
                  {genreNames[story.genre as keyof typeof genreNames]}
                </span>
              </div>
              {story.description && (
                <p className="text-gray-600 text-sm mb-2 line-clamp-1">{story.description}</p>
              )}
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {formatDate(story.updatedAt)}
                </div>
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
            <div className="flex items-center space-x-2">
              <Link
                to={`/story/${story.id}`}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                继续
              </Link>
              <div className="relative">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <MoreVertical className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow card-hover">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{story.title}</h3>
            <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${genreColors[story.genre as keyof typeof genreColors]}`}>
              {genreNames[story.genre as keyof typeof genreNames]}
            </span>
          </div>
          <div className="relative">
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <MoreVertical className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>
        
        {story.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{story.description}</p>
        )}
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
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
          className="block w-full text-center py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          继续故事
        </Link>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">我的故事库</h1>
          <p className="text-gray-600 mt-1">管理你的所有故事作品</p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          创建新故事
        </Link>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索故事标题或描述..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-4 w-4 mr-2" />
              筛选
            </button>
            
            <div className="flex border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 筛选选项 */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre.value}
                  onClick={() => setSelectedGenre(genre.value)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    selectedGenre === genre.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {genre.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 故事列表 */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="加载故事中..." />
        </div>
      ) : filteredStories.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <BookOpen className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || selectedGenre ? '没有找到匹配的故事' : '还没有故事'}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || selectedGenre 
              ? '尝试调整搜索条件或筛选器'
              : '开始创建你的第一个故事吧！'
            }
          </p>
          <Link
            to="/create"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            创建故事
          </Link>
        </div>
      ) : (
        <div className={
          viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filteredStories.map((story) => (
            <StoryCard key={story.id} story={story} viewMode={viewMode} />
          ))}
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
