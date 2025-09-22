import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { userAPI } from '../services/api';
import { 
  User, 
  Mail, 
  Calendar, 
  Edit3, 
  Save, 
  X,
  Camera,
  Settings,
  BookOpen,
  Heart,
  MessageCircle
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [editData, setEditData] = useState({
    username: '',
    bio: '',
    avatar: ''
  });

  useEffect(() => {
    if (user) {
      setEditData({
        username: user.username,
        bio: user.bio || '',
        avatar: user.avatar || ''
      });
    }
    loadStats();
  }, [user]);

  const loadStats = async () => {
    try {
      const statsData = await userAPI.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('加载统计信息失败:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProfile(editData);
      toast.success('资料更新成功！');
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.message || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      username: user?.username || '',
      bio: user?.bio || '',
      avatar: user?.avatar || ''
    });
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  if (!user) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" text="加载用户信息中..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* 用户资料卡片 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 h-32"></div>
        
        <div className="px-6 pb-6">
          <div className="flex items-start justify-between -mt-16">
            <div className="flex items-end space-x-4">
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                  {user.avatar ? (
                    <img src={user.avatar} alt="头像" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User className="h-12 w-12 text-gray-400" />
                  )}
                </div>
                {isEditing && (
                  <button className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-2 rounded-full hover:bg-primary-700 transition-colors">
                    <Camera className="h-4 w-4" />
                  </button>
                )}
              </div>
              
              <div className="pb-4">
                <h1 className="text-2xl font-bold text-gray-900">
                  {isEditing ? (
                    <input
                      type="text"
                      name="username"
                      value={editData.username}
                      onChange={handleChange}
                      className="bg-transparent border-b border-gray-300 focus:border-primary-500 focus:outline-none"
                    />
                  ) : (
                    user.username
                  )}
                </h1>
                <p className="text-gray-600 flex items-center">
                  <Mail className="h-4 w-4 mr-1" />
                  {user.email}
                </p>
                <p className="text-sm text-gray-500 flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  加入于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                </p>
              </div>
            </div>
            
            <div className="flex space-x-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        保存
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <X className="h-4 w-4 mr-2" />
                    取消
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  编辑资料
                </button>
              )}
            </div>
          </div>
          
          {/* 个人简介 */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">个人简介</h3>
            {isEditing ? (
              <textarea
                name="bio"
                value={editData.bio}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="介绍一下自己..."
              />
            ) : (
              <p className="text-gray-700">
                {user.bio || '这个人很懒，什么都没有留下...'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 统计信息 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <BookOpen className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">创作故事</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStories}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Heart className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">获得点赞</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalLikes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">发表评论</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalComments}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 故事类型分布 */}
      {stats?.storiesByGenre && stats.storiesByGenre.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">创作偏好</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.storiesByGenre.map((item: any, index: number) => (
              <div key={index} className="text-center">
                <div className="text-2xl font-bold text-primary-600 mb-1">
                  {item._count.genre}
                </div>
                <div className="text-sm text-gray-600">
                  {item.genre === 'fantasy' ? '奇幻' :
                   item.genre === 'scifi' ? '科幻' :
                   item.genre === 'mystery' ? '悬疑' :
                   item.genre === 'horror' ? '恐怖' :
                   item.genre === 'romance' ? '浪漫' :
                   item.genre === 'adventure' ? '冒险' : item.genre}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 设置选项 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">账户设置</h3>
        <div className="space-y-4">
          <button className="flex items-center w-full p-4 text-left hover:bg-gray-50 rounded-lg transition-colors">
            <Settings className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <div className="font-medium text-gray-900">偏好设置</div>
              <div className="text-sm text-gray-500">调整界面主题、AI 参数等</div>
            </div>
          </button>
          
          <button className="flex items-center w-full p-4 text-left hover:bg-gray-50 rounded-lg transition-colors">
            <Mail className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <div className="font-medium text-gray-900">通知设置</div>
              <div className="text-sm text-gray-500">管理邮件通知和推送设置</div>
            </div>
          </button>
          
          <button className="flex items-center w-full p-4 text-left hover:bg-gray-50 rounded-lg transition-colors text-red-600">
            <User className="h-5 w-5 text-red-400 mr-3" />
            <div>
              <div className="font-medium">删除账户</div>
              <div className="text-sm text-red-500">永久删除账户和所有数据</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
