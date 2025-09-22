import { create } from 'zustand';
import { storyAPI } from '../services/api';

export interface StoryHistory {
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: string;
}

export interface Story {
  id: string;
  title: string;
  description?: string;
  genre: string;
  status: string;
  isPublic: boolean;
  content: {
    history: StoryHistory[];
    character: string;
    background: string;
  };
  settings?: {
    temperature: number;
    maxTokens: number;
    model: string;
  };
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    username: string;
    avatar?: string;
  };
  _count?: {
    likes: number;
    comments: number;
  };
}

interface StoryState {
  currentStory: Story | null;
  stories: Story[];
  loading: boolean;
  error: string | null;
  
  // Actions
  createStory: (data: {
    title: string;
    genre: string;
    description?: string;
    character?: string;
    background?: string;
  }) => Promise<Story>;
  loadStory: (id: string) => Promise<void>;
  continueStory: (id: string, action: string) => Promise<void>;
  loadStories: (page?: number, limit?: number) => Promise<void>;
  updateStorySettings: (id: string, settings: any) => Promise<void>;
  deleteStory: (id: string) => Promise<void>;
  clearCurrentStory: () => void;
  clearError: () => void;
}

export const useStoryStore = create<StoryState>((set, get) => ({
  currentStory: null,
  stories: [],
  loading: false,
  error: null,

  createStory: async (data) => {
    console.log('开始创建故事:', data);
    set({ loading: true, error: null });
    try {
      const story = await storyAPI.create(data);
      console.log('故事创建成功:', story);
      set({ loading: false, error: null });
      return story;
    } catch (error: any) {
      console.error('创建故事失败:', error);
      set({
        loading: false,
        error: error.response?.data?.error || '创建故事失败'
      });
      throw error;
    }
  },

  loadStory: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const story = await storyAPI.getById(id);
      console.log('加载的故事数据:', story);
      
      // 确保 content 字段被正确解析
      if (story.content && typeof story.content === 'string') {
        try {
          story.content = JSON.parse(story.content);
        } catch (e) {
          console.error('解析故事内容失败:', e);
          story.content = { history: [], character: '', background: '' };
        }
      }
      
      set({ currentStory: story, loading: false, error: null });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.error || '加载故事失败'
      });
      throw error;
    }
  },

  continueStory: async (id: string, action: string) => {
    set({ loading: true, error: null });
    try {
      const story = await storyAPI.continue(id, action);
      console.log('继续故事后的数据:', story);
      
      // 确保 content 字段被正确解析
      if (story.content && typeof story.content === 'string') {
        try {
          story.content = JSON.parse(story.content);
        } catch (e) {
          console.error('解析故事内容失败:', e);
          story.content = { history: [], character: '', background: '' };
        }
      }
      
      set({ currentStory: story, loading: false, error: null });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.error || '继续故事失败'
      });
      throw error;
    }
  },

  loadStories: async (page = 1, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await storyAPI.getAll(page, limit);
      set({ 
        stories: response.stories, 
        loading: false, 
        error: null 
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.error || '加载故事列表失败'
      });
      throw error;
    }
  },

  updateStorySettings: async (id: string, settings: any) => {
    set({ loading: true, error: null });
    try {
      const story = await storyAPI.updateSettings(id, settings);
      set({ 
        currentStory: story, 
        loading: false, 
        error: null 
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.error || '更新设置失败'
      });
      throw error;
    }
  },

  deleteStory: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await storyAPI.delete(id);
      const { stories } = get();
      set({ 
        stories: stories.filter(story => story.id !== id),
        loading: false, 
        error: null 
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.error || '删除故事失败'
      });
      throw error;
    }
  },

  clearCurrentStory: () => {
    set({ currentStory: null });
  },

  clearError: () => {
    set({ error: null });
  }
}));
