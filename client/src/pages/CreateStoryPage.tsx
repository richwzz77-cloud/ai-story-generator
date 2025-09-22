import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStoryStore } from '../stores/storyStore';
import { 
  BookOpen, 
  User, 
  MapPin, 
  Sparkles,
  ArrowRight,
  Wand2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const CreateStoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { createStory, loading } = useStoryStore();
  
  const [formData, setFormData] = useState({
    title: '',
    genre: 'fantasy',
    description: '',
    character: '',
    background: ''
  });

  const genres = [
    { value: 'fantasy', label: '奇幻冒险', emoji: '🧙‍♂️', description: '魔法、龙、精灵的奇幻世界' },
    { value: 'scifi', label: '科幻未来', emoji: '🚀', description: '太空、机器人、未来科技' },
    { value: 'mystery', label: '悬疑推理', emoji: '🔍', description: '谜题、侦探、推理破案' },
    { value: 'horror', label: '恐怖惊悚', emoji: '👻', description: '恐怖、超自然、惊悚体验' },
    { value: 'romance', label: '浪漫爱情', emoji: '💕', description: '爱情、情感、人际关系' },
    { value: 'adventure', label: '冒险探索', emoji: '⚔️', description: '探险、旅行、挑战未知' }
  ];

  const presetCharacters = {
    fantasy: ['勇敢的骑士', '神秘的法师', '精灵弓箭手', '矮人战士'],
    scifi: ['太空飞行员', '机器人工程师', '外星生物学家', '星际商人'],
    mystery: ['私家侦探', '警探', '记者', '心理学家'],
    horror: ['超自然调查员', '驱魔师', '幸存者', '超自然现象研究者'],
    romance: ['艺术家', '医生', '教师', '音乐家'],
    adventure: ['探险家', '考古学家', '登山者', '旅行者']
  };

  const presetBackgrounds = {
    fantasy: ['魔法学院', '龙之谷', '精灵森林', '矮人矿山'],
    scifi: ['太空站', '未来城市', '外星殖民地', '虚拟现实世界'],
    mystery: ['小镇', '大城市', '孤岛', '古堡'],
    horror: ['废弃医院', '闹鬼古宅', '森林深处', '地下墓穴'],
    romance: ['海滨小镇', '大学校园', '咖啡厅', '花园'],
    adventure: ['热带雨林', '沙漠绿洲', '雪山', '深海']
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('请输入故事标题');
      return;
    }

    try {
      const story = await createStory({
        title: formData.title,
        genre: formData.genre,
        description: formData.description,
        character: formData.character || presetCharacters[formData.genre as keyof typeof presetCharacters][0],
        background: formData.background || presetBackgrounds[formData.genre as keyof typeof presetBackgrounds][0]
      });
      
      toast.success('故事创建成功！');
      navigate(`/story/${story.id}`);
    } catch (error: any) {
      toast.error(error.message || '创建故事失败');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const selectedGenre = genres.find(g => g.value === formData.genre);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">创建新故事</h1>
        <p className="text-gray-600">选择你的故事类型和设定，开始你的创作之旅</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 基本信息 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">基本信息</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                故事标题 *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="给你的故事起一个吸引人的标题"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                故事简介
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="简单描述你的故事主题或背景"
              />
            </div>
          </div>
        </div>

        {/* 故事类型 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">选择故事类型</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {genres.map((genre) => (
              <label
                key={genre.value}
                className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all ${
                  formData.genre === genre.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="genre"
                  value={genre.value}
                  checked={formData.genre === genre.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className="text-center">
                  <div className="text-2xl mb-2">{genre.emoji}</div>
                  <div className="font-semibold text-gray-900">{genre.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{genre.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* 角色设定 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">角色设定</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择或自定义角色
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                {presetCharacters[formData.genre as keyof typeof presetCharacters]?.map((char, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFormData({ ...formData, character: char })}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      formData.character === char
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {char}
                  </button>
                ))}
              </div>
              <input
                type="text"
                name="character"
                value={formData.character}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="或输入自定义角色"
              />
            </div>
          </div>
        </div>

        {/* 背景设定 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">故事背景</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择或自定义背景
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                {presetBackgrounds[formData.genre as keyof typeof presetBackgrounds]?.map((bg, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFormData({ ...formData, background: bg })}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      formData.background === bg
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
              <input
                type="text"
                name="background"
                value={formData.background}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="或输入自定义背景"
              />
            </div>
          </div>
        </div>

        {/* 预览 */}
        {selectedGenre && (
          <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">故事预览</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p><strong>类型：</strong>{selectedGenre.label}</p>
              <p><strong>角色：</strong>{formData.character || presetCharacters[formData.genre as keyof typeof presetCharacters]?.[0]}</p>
              <p><strong>背景：</strong>{formData.background || presetBackgrounds[formData.genre as keyof typeof presetBackgrounds]?.[0]}</p>
            </div>
          </div>
        )}

        {/* 提交按钮 */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/library')}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={loading || !formData.title.trim()}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {loading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <Wand2 className="h-5 w-5 mr-2" />
                开始创作
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateStoryPage;
