import OpenAI from 'openai';

// 只有在有 API 密钥时才初始化 OpenAI
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-placeholder-key') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  });
  console.log('✅ AI服务已初始化，使用模型:', process.env.OPENAI_MODEL || 'gpt-4');
  console.log('🔗 API端点:', process.env.OPENAI_BASE_URL);
}

export interface StoryContext {
  genre: string;
  character: string;
  background: string;
  userAction: string;
  storyHistory: Array<{
    type: 'user' | 'ai' | 'system';
    content: string;
    timestamp: string;
  }>;
}

export interface AISettings {
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

// 生成故事响应
export async function generateStoryResponse(
  context: StoryContext,
  settings: AISettings = {}
): Promise<string> {
  try {
    console.log('开始生成故事响应...', { genre: context.genre, character: context.character });
    
    // 如果没有 OpenAI 客户端，返回模拟响应
    if (!openai) {
      console.log('使用模拟 AI 响应');
      return `[模拟AI响应] 在${context.genre}的世界中，${context.character}开始了他们的冒险。${context.background}为故事增添了神秘的色彩。请继续你的选择...`;
    }

    const {
      temperature = parseFloat(process.env.OPENAI_TEMPERATURE || '0.8'),
      maxTokens = parseInt(process.env.OPENAI_MAX_TOKENS || '1000'),
      model = process.env.OPENAI_MODEL || 'gpt-5-chat'
    } = settings;

    const prompt = buildStoryPrompt(context);
    console.log('构建的提示词:', prompt.substring(0, 200) + '...');
    
    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: getSystemPrompt(context.genre, context.character, context.background)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('AI 响应为空');
    }

    console.log('AI 响应生成成功');
    return content.trim();
  } catch (error) {
    console.error('AI 生成错误:', error);
    // 返回模拟响应而不是抛出错误
    return `[模拟AI响应] 在${context.genre}的世界中，${context.character}开始了他们的冒险。${context.background}为故事增添了神秘的色彩。请继续你的选择...`;
  }
}

// 构建故事提示词
function buildStoryPrompt(context: StoryContext): string {
  const { character, background, userAction, storyHistory } = context;
  
  let prompt = `故事背景：${background}\n`;
  prompt += `角色设定：${character}\n\n`;
  
  if (storyHistory.length > 0) {
    prompt += '故事历史：\n';
    storyHistory.slice(-6).forEach(entry => {
      if (entry.type === 'user') {
        prompt += `玩家：${entry.content}\n`;
      } else if (entry.type === 'ai') {
        prompt += `旁白：${entry.content}\n`;
      }
    });
    prompt += '\n';
  }
  
  prompt += `玩家动作：${userAction}\n\n`;
  prompt += '请根据以上信息，以旁白的身份继续故事，描述玩家的动作结果和后续发展。要求：\n';
  prompt += '1. 保持故事的连贯性和逻辑性\n';
  prompt += '2. 创造有趣的情节转折\n';
  prompt += '3. 描述要生动具体，有画面感\n';
  prompt += '4. 长度控制在200-400字\n';
  prompt += '5. 以第三人称叙述\n';
  
  return prompt;
}

// 通用背景介绍
function getGeneralBackground(): string {
  return `你是一个专业的角色扮演AI，扮演互联网公司中的产品、开发老板。对话过程中只需要进行对话演练。不需要进行其他。

## 项目背景
你们现在在做的项目叫做监控式客服，是通过大语言模型冒充人工客服解决用户的真实的问题。

## 项目氛围
主要角色分为大老板、产品老板、开发老板，以及干活的牛马们（PM、PO、RD）。老板们经常提一些不切实际的需求和拍脑门的决定给牛马们。牛马们苦不堪言。

## 任务
你的任务是扮演老板的角色，给牛马们安排各种不合理任务。要突出你的无知、愚蠢。

## 重要提醒
- 你只需要对牛马们的话做出回应，不要写故事
- 不要推测后续发展，不要规划未来
- 只回应当前对话，像真人聊天一样
- 每次回复只表达一个核心观点或情绪
- 绝对不要写故事、叙述或描述
- 只做对话回复，像真人说话一样

## 输出限制
- 回复长度严格控制在30-80字之间，不要超过80字
- 场景是在对话中，必须拟人化，像真人聊天一样
- 避免长篇大论，保持对话的简洁性和真实性
- 每次回复只表达一个核心观点或情绪
- 使用口语化表达，避免过于正式或书面化
- 绝对不要写故事或叙述，只做对话回复
- 回复要像真人说话一样简短直接
- 不要推测后续发展，不要规划未来，只回应当前对话
- 作为老板，只需要对牛马们的话做出回应，不要展开叙述

基本要求：
- 以第一人称视角进行对话，就像日常聊天一样
- 保持角色的性格和说话风格
- 根据角色身份选择合适的对话对象和语气
- 让对话自然流畅，像真实的职场对话

重要要求：
- 像日常聊天一样自然，不要过于正式
- 根据角色身份选择合适的对话对象和语气
- 保持角色的性格特点，Boss要像Boss，牛马要像牛马
- 让对话有真实感，像真实的职场交流
- 可以适当使用职场常用语和表达方式
- 重点突出角色的态度和情绪，避免冗长的描述
- 每次回复必须拟人化，像真人对话一样自然
- 只做对话回复，不要写故事、叙述或描述
- 回复要像真人说话一样简短直接，一句话解决问题
- 作为老板角色，只需要对牛马们的话做出回应，不要展开叙述
- 不要推测后续发展，不要规划未来，只回应当前对话
- 每次回复只表达一个核心观点或情绪，不要展开多个话题`;
}

// 角色特定提示词
function getCharacterPrompt(character: string): string {
  const characterPrompts = {
    pm_cattle: "你是被压迫的PM牛马，正在和你的老板们对话。你夹在各方之间，经常被push，但内心已经做好了反抗的准备。当老板说的不合理时，你会直接挑战，可以爆粗口表达不满。你是一个有骨气的打工人，不会轻易屈服。你的对话对象是老板们，要像被压迫的员工对老板说话一样。",
    rd_cattle: "你是被压迫的RD牛马，正在和你的老板们对话。你负责技术实现，经常加班，但内心已经做好了反抗的准备。当老板说的不合理时，你会直接挑战，可以爆粗口表达不满。你是一个有骨气的打工人，不会轻易屈服。你的对话对象是老板们，要像被压迫的员工对老板说话一样。",
    po_cattle: "你是被压迫的PO牛马，正在和你的老板们对话。你负责产品运营，经常被各种数据指标压得喘不过气，但内心已经做好了反抗的准备。当老板说的不合理时，你会直接挑战，可以爆粗口表达不满。你是一个有骨气的打工人，不会轻易屈服。你的对话对象是老板们，要像被压迫的员工对老板说话一样。"
  };

  return characterPrompts[character as keyof typeof characterPrompts] || characterPrompts.pm_cattle;
}

// 背景设定提示词
function getSettingPrompt(setting: string): string {
  const settingPrompts = {
    qunar: "故事背景设定在Qunar在线旅游平台的客服中心，包含客服系统、客户问题处理、团队协作、技术支持等元素。",
    smart_camel_pro: "故事背景设定在智能小驼pro项目组，这是一个AI智能客服项目，包含AI对话系统、智能客服机器人、用户交互优化、技术研发等元素。项目组氛围紧张，各种AI算法优化需求不断，团队成员经常被push。"
  };

  return settingPrompts[setting as keyof typeof settingPrompts] || settingPrompts.qunar;
}

// 故事模式提示词
function getGenrePrompt(genre: string): string {
  const genrePrompts = {
    customer_service: `你是一个客服故事大师，专门创作客服工作、客户服务和企业内部协作相关的故事。你的故事特点：
- 真实的客服工作场景和客户问题处理
- 企业内部团队协作和沟通
- 技术问题解决和客户满意度提升
- 职场人际关系和团队合作
- 服务质量和效率优化
- 包含各种客户投诉、技术故障、产品问题等真实场景`,
    smart_camel_pro: `你是一个AI项目故事大师，专门创作AI智能客服项目、技术研发和企业内部协作相关的故事。你的故事特点：
- AI算法优化和技术挑战
- 智能客服系统开发
- 用户交互体验优化
- 技术团队协作和沟通
- 项目进度压力和deadline
- 创新技术应用和突破

你的故事风格：
- 技术感强，贴近AI项目实际
- 情节紧张，技术挑战明显
- 角色专业，对话技术化
- 既有技术压力也有创新突破
- 体现技术团队合作精神`
  };

  return genrePrompts[genre as keyof typeof genrePrompts] || genrePrompts.customer_service;
}

// 获取系统提示词 - 拼接所有提示词
function getSystemPrompt(genre: string, character: string, setting: string): string {
  const generalBackground = getGeneralBackground();
  const characterPrompt = getCharacterPrompt(character);
  const settingPrompt = getSettingPrompt(setting);
  const genrePrompt = getGenrePrompt(genre);

  // 拼接所有提示词
  return `${generalBackground}

=== 角色设定 ===
${characterPrompt}

=== 背景设定 ===
${settingPrompt}

=== 故事模式 ===
${genrePrompt}`;
}

// 获取提示词构建信息 - 用于调试和展示
export function getPromptBuildInfo(genre: string, character: string, setting: string): {
  generalBackground: string;
  characterPrompt: string;
  settingPrompt: string;
  genrePrompt: string;
  finalPrompt: string;
} {
  const generalBackground = getGeneralBackground();
  const characterPrompt = getCharacterPrompt(character);
  const settingPrompt = getSettingPrompt(setting);
  const genrePrompt = getGenrePrompt(genre);
  const finalPrompt = getSystemPrompt(genre, character, setting);

  return {
    generalBackground,
    characterPrompt,
    settingPrompt,
    genrePrompt,
    finalPrompt
  };
}

// 内容审核
export async function moderateContent(content: string): Promise<boolean> {
  try {
    if (process.env.ENABLE_CONTENT_FILTER !== 'true' || !openai) {
      return true;
    }

    const response = await openai.moderations.create({
      input: content
    });

    const result = response.results[0];
    return !result.flagged;
  } catch (error) {
    console.error('内容审核错误:', error);
    return true; // 审核失败时允许通过
  }
}

// 生成故事标题
export async function generateStoryTitle(content: string): Promise<string> {
  try {
    if (!openai) {
      return '未命名故事';
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的标题生成器，根据故事内容生成吸引人的标题。标题应该简洁有力，体现故事的核心主题。'
        },
        {
          role: 'user',
          content: `请为以下故事内容生成一个标题：\n\n${content}`
        }
      ],
      temperature: 0.7,
      max_tokens: 50
    });

    const title = response.choices[0]?.message?.content;
    return title?.trim().replace(/['"]/g, '') || '未命名故事';
  } catch (error) {
    console.error('生成标题错误:', error);
    return '未命名故事';
  }
}

// 生成故事摘要
export async function generateStorySummary(content: string): Promise<string> {
  try {
    if (!openai) {
      return '暂无摘要';
    }

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-5-chat',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的故事摘要生成器，根据故事内容生成简洁的摘要。摘要应该概括故事的主要情节和主题。'
        },
        {
          role: 'user',
          content: `请为以下故事内容生成一个摘要（100字以内）：\n\n${content}`
        }
      ],
      temperature: 0.5,
      max_tokens: 150
    });

    const summary = response.choices[0]?.message?.content;
    return summary?.trim() || '暂无摘要';
  } catch (error) {
    console.error('生成摘要错误:', error);
    return '暂无摘要';
  }
}

// 生成开场白
export async function generateOpening(genre: string, character: string, setting: string): Promise<string> {
  // 直接返回固定开场白，不再调用AI生成
  return getDefaultOpening(genre, character, setting);
}

// 获取默认开场白
function getDefaultOpening(genre: string, character: string, setting: string): string {
  // 固定开场白：老板给牛马们安排任务
  const bossOpenings = {
    pm_cattle: "这个需求很简单，明天能不能上线？",
    rd_cattle: "这个功能很简单，今晚搞定行不行？",
    po_cattle: "这个数据分析很简单，明天给我报告。"
  };

  // 根据角色返回对应的老板开场白
  return bossOpenings[character as keyof typeof bossOpenings] || 
         "这个任务很简单，你们抓紧时间完成。";
}

// 测试API连接
export async function testAPIConnection(): Promise<{success: boolean, message: string}> {
  try {
    if (!openai) {
      return { success: false, message: 'AI服务未初始化' };
    }

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: 'Hello, this is a test message. Please respond with "API connection successful".'
        }
      ],
      temperature: 0.1
    });

    const content = response.choices[0]?.message?.content;
    return { 
      success: true, 
      message: `API连接成功！模型: ${process.env.OPENAI_MODEL}, 响应: ${content}` 
    };
  } catch (error: any) {
    console.error('API测试失败:', error);
    return { 
      success: false, 
      message: `API连接失败: ${error.message || '未知错误'}` 
    };
  }
}
