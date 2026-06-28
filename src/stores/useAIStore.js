import { create } from 'zustand';
import { useTaskStore } from './useTaskStore';
import { useProjectStore } from './useProjectStore';
import { generateId } from '../utils/idGenerator';

// A local mock AI generator that creates context-aware responses in Arabic based on the live app state
const generateLocalSmartResponse = (text, tasks, projects) => {
  const query = text.toLowerCase().trim();

  // 1. Backlog Catch-up Schedule
  if (query.includes('جدول') || query.includes('متراكم') || query.includes('تراكم') || query.includes('backlog') || query.includes('schedule')) {
    const overdueTasks = tasks.filter(t => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high' || (t.dueDate && new Date(t.dueDate) < new Date())));
    const pendingTasks = tasks.filter(t => t.status !== 'done' && !overdueTasks.includes(t));
    const allBacklog = [...overdueTasks, ...pendingTasks].slice(0, 6);

    if (allBacklog.length === 0) {
      return {
        content: `**أهلاً بك!** لقد قمت بفحص قائمة المهام الخاصة بك، وتبين أنه **ليس لديك أي مهام متأخرة أو متراكمة حالياً!** 🎉\n\nأنت تسير بشكل ممتاز جداً. هل هناك أي شيء آخر يمكنني مساعدتك به؟`,
        metadata: null
      };
    }

    // Build the Markdown Table
    let tableContent = `لقد قمت بتحليل المهام المتراكمة لديك وعملت خطة جدولة منسقة مقسمة على **3 أيام** لتقليل الضغط وتصفية المتراكم:\n\n`;
    tableContent += `| اليوم | المهمة | الأولوية | المشروع |\n`;
    tableContent += `| :--- | :--- | :--- | :--- |\n`;

    const scheduleActions = [];
    const today = new Date();

    allBacklog.forEach((task, index) => {
      const dayIndex = Math.floor(index / 2) + 1; // 2 tasks per day
      const targetDate = new Date();
      targetDate.setDate(today.getDate() + dayIndex - 1);
      const formattedDate = targetDate.toISOString().split('T')[0];
      
      const project = projects.find(p => p.id === task.projectId);
      const projectName = project ? project.name : 'عام';
      const priorityText = task.priority === 'urgent' ? '🚨 عاجل جداً' : task.priority === 'high' ? '🔥 عالي' : '⚡ متوسط';

      tableContent += `| **اليوم ${dayIndex}** | ${task.title} | ${priorityText} | *${projectName}* |\n`;
      
      scheduleActions.push({
        taskId: task.id,
        title: task.title,
        newDueDate: formattedDate,
        day: dayIndex
      });
    });

    tableContent += `\n\nيمكنك تطبيق هذا الجدول المقترح تلقائياً لتحديث تواريخ الاستحقاق للمهام في لوحة التحكم بضغطة زر واحدة أدناه. 👇`;

    return {
      content: tableContent,
      metadata: {
        type: 'schedule_backlog',
        schedule: scheduleActions
      }
    };
  }

  // 2. Task Breakdown (Subtask Generator)
  if (query.includes('تفكيك') || query.includes('تقسيم') || query.includes('جزئ') || query.includes('breakdown') || query.includes('subtask')) {
    const activeTasks = tasks.filter(t => t.status !== 'done').slice(0, 10);
    if (activeTasks.length === 0) {
      return {
        content: `عذراً، لم أجد أي مهام نشطة حالياً لتفكيكها. يرجى إضافة مهام جديدة أولاً!`,
        metadata: null
      };
    }

    // Return a message that lists the tasks so the user can choose which one to break down
    let content = `يرجى تحديد المهمة التي ترغب في تفكيكها إلى مهام فرعية أصغر وأكثر قابلية للإنجاز:\n\n`;
    activeTasks.forEach((t, i) => {
      content += `${i + 1}. **${t.title}**\n`;
    });
    content += `\n*اكتب رقم المهمة أو اسمها لأقوم بتفكيكها فوراً!*`;

    // Alternatively, let's pass the tasks as a menu in metadata so the component renders a interactive select dropdown!
    return {
      content: content,
      metadata: {
        type: 'select_task_breakdown',
        tasks: activeTasks.map(t => ({ id: t.id, title: t.title }))
      }
    };
  }

  // 3. Priorities matrix (Eisenhower)
  if (query.includes('أولوية') || query.includes('ترتيب') || query.includes('تنظيم') || query.includes('priority') || query.includes('matrix')) {
    const activeTasks = tasks.filter(t => t.status !== 'done');
    if (activeTasks.length === 0) {
      return {
        content: `لا توجد مهام نشطة حالياً لتصنيف أولوياتها. ابدأ بإضافة بعض المهام وسأقوم بفرزها لك!`,
        metadata: null
      };
    }

    const today = new Date();
    const twoDaysLater = new Date();
    twoDaysLater.setDate(today.getDate() + 2);

    const q1 = []; // Urgent & Important
    const q2 = []; // Important & Not Urgent
    const q3 = []; // Urgent & Not Important
    const q4 = []; // Not Urgent & Not Important

    activeTasks.forEach(t => {
      const isUrgent = t.dueDate && new Date(t.dueDate) <= twoDaysLater;
      const isImportant = t.priority === 'urgent' || t.priority === 'high';

      if (isImportant && isUrgent) q1.push(t);
      else if (isImportant && !isUrgent) q2.push(t);
      else if (!isImportant && isUrgent) q3.push(t);
      else q4.push(t);
    });

    let content = `### 🎯 مصفوفة الأولويات (Eisenhower Matrix) لمهامك:\n\n`;
    
    content += `🟩 **1. هام وعاجل (افعلها الآن):**\n`;
    if (q1.length > 0) q1.slice(0, 3).forEach(t => content += `  - ${t.title}\n`);
    else content += `  *(لا توجد مهام حالياً)*\n`;

    content += `🟦 **2. هام وغير عاجل (خطط لها):**\n`;
    if (q2.length > 0) q2.slice(0, 3).forEach(t => content += `  - ${t.title}\n`);
    else content += `  *(لا توجد مهام حالياً)*\n`;

    content += `🟧 **3. عاجل وغير هام (فوضها أو بسطها):**\n`;
    if (q3.length > 0) q3.slice(0, 3).forEach(t => content += `  - ${t.title}\n`);
    else content += `  *(لا توجد مهام حالياً)*\n`;

    content += `🟥 **4. غير هام وغير عاجل (تخلص منها/أجلها):**\n`;
    if (q4.length > 0) q4.slice(0, 3).forEach(t => content += `  - ${t.title}\n`);
    else content += `  *(لا توجد مهام حالياً)*\n`;

    content += `\nتساعدك هذه المصفوفة على التركيز أولاً على المهام في الربع الأخضر (هام وعاجل) لزيادة إنتاجيتك!`;

    return {
      content,
      metadata: {
        type: 'eisenhower_matrix',
        matrix: { q1, q2, q3, q4 }
      }
    };
  }

  // 4. Productivity advice / Motivation
  if (query.includes('نصيحة') || query.includes('كسل') || query.includes('تحفيز') || query.includes('طاقة') || query.includes('advice') || query.includes('motivation')) {
    const tips = [
      `💡 **قاعدة الـ 5 دقائق:** إذا كنت تشعر بالكسل تجاه مهمة معينة، عاهد نفسك أن تعمل عليها لمدة 5 دقائق فقط. غالباً ما ستستمر في العمل بعد انقضاء الدقائق الخمس!`,
      `⏱️ **طريقة البومودورو (الطماطم):** اعمل بتركيز كامل لمدة 25 دقيقة، ثم خذ استراحة لمدة 5 دقائق. بعد 4 دورات خذ استراحة طويلة (15-30 دقيقة). هذا يحمي عقلك من الإرهاق.`,
      `📝 **قاعدة المهام الثلاث:** ابدأ يومك بتحديد 3 مهام رئيسية فقط تريد إنجازها. ركّز عليها بالكامل قبل التفكير في أي شيء آخر.`,
      `🌟 **التخلص من المشتتات:** أبعد هاتفك عن متناول يدك وضعه في وضع الصامت أثناء ساعات العمل العميقة. تقليل المشتتات البصرية يزيد التركيز بنسبة 40%.`
    ];
    const quotes = [
      `"البداية هي نصف كل عمل." - أرسطو`,
      `"لا تؤجل عمل اليوم إلى الغد." - عمر بن الخطاب`,
      `"الإنتاجية ليست أبداً وليدة الصدفة. بل هي دائماً نتيجة الالتزام بالتميز والتخطيط الذكي والجهد المركّز." - بايرون بيك`
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

    return {
      content: `### 💪 جرعة إنتاجية وتحفيز:\n\n${randomTip}\n\n---\n\n> *${randomQuote}*\n\nكيف تود أن ننظم مهامك الآن؟`,
      metadata: null
    };
  }

  // Generic breakdown of a specific selected task index or title
  const numberMatch = text.match(/\d+/);
  if (numberMatch) {
    const taskIndex = parseInt(numberMatch[0]) - 1;
    const activeTasks = tasks.filter(t => t.status !== 'done');
    if (activeTasks[taskIndex]) {
      const task = activeTasks[taskIndex];
      return generateTaskBreakdownResponse(task);
    }
  }

  // Check if text matches task title
  const matchedTask = tasks.find(t => t.status !== 'done' && text.includes(t.title));
  if (matchedTask) {
    return generateTaskBreakdownResponse(matchedTask);
  }

  // Default response
  return {
    content: `مرحباً! أنا مساعدك الذكي في **TaskFlow**. 🤖✨\n\nيمكنني مساعدتك في تنظيم أعمالك وزيادة إنتاجيتك من خلال:\n- **جدولة المهام المتراكمة** (اكتب "جدولة المتراكم")\n- **تفكيك المهام الكبيرة** إلى خطوات فرعية (اكتب "تفكيك مهمة")\n- **عرض مصفوفة الأولويات** (اكتب "مصفوفة الأولويات")\n- **نصائح للإنتاجية** للتغلب على الكسل (اكتب "نصيحة أو كسل")\n\nأو يمكنك كتابة أي استفسار آخر وسأجيبك فوراً! يمكنك أيضاً ربط مفتاح **Gemini API** من الإعدادات للدردشة الذكية الكاملة.`,
    metadata: null
  };
};

const generateTaskBreakdownResponse = (task) => {
  // Let's generate subtasks based on task title keywords
  const title = task.title.toLowerCase();
  let subtasks = [];

  if (title.includes('تصميم') || title.includes('واجهة') || title.includes('ui') || title.includes('design')) {
    subtasks = [
      'جمع المتطلبات وتحديد عناصر الواجهة (Wireframing)',
      'تصميم الهيكل الأساسي للواجهات والألوان في فيجما (Mockup)',
      'مراجعة التصميم والتأكد من تجربة المستخدم وسهولة التصفح (UX)',
      'تجهيز وتصدير الأيقونات والصور والأصول البرمجية'
    ];
  } else if (title.includes('برمجة') || title.includes('تطوير') || title.includes('كود') || title.includes('code') || title.includes('dev') || title.includes('إنشاء')) {
    subtasks = [
      'كتابة الهيكل البرمجي والمكونات الأساسية (HTML/React Components)',
      'إضافة التنسيقات والاستجابة لجميع الشاشات (CSS/Tailwind)',
      'ربط منطق الكود وإدارة الحالة ومزامنة البيانات (Zustand/API)',
      'اختبار الكود وحل المشاكل البرمجية والتحقق من الأداء'
    ];
  } else if (title.includes('اختبار') || title.includes('فحص') || title.includes('test')) {
    subtasks = [
      'كتابة حالات الاختبار المطلوبة وتغطية الكود (Test Cases)',
      'إجراء الاختبار اليدوي للتحقق من واجهات المستخدم على المتصفحات المختلفة',
      'فحص استجابة الأكواد في حالات الخطأ وانقطاع الشبكة',
      'توثيق الأخطاء المكتشفة وتمريرها للمطورين'
    ];
  } else {
    subtasks = [
      'مراجعة وتحديد أهداف المهمة بدقة',
      'البدء في تنفيذ المرحلة الأولى الأساسية للمهمة',
      'التحقق من جودة المخرجات وصحتها',
      'إضافة اللمسات النهائية وتوثيق العمل'
    ];
  }

  let content = `لقد قمت بتحليل مهمة **"${task.title}"** وتفكيكها إلى **${subtasks.length} مهام فرعية** منظمة:\n\n`;
  subtasks.forEach((sub, i) => {
    content += `📍 **الخطوة ${i + 1}:** ${sub}\n`;
  });
  content += `\nيمكنك بضغطة زر واحدة أدناه إدراج هذه الخطوات تلقائياً كمهام فرعية داخل المهمة في لوحة التحكم! 🚀`;

  return {
    content,
    metadata: {
      type: 'add_subtasks',
      taskId: task.id,
      taskTitle: task.title,
      subtasks: subtasks
    }
  };
};

export const useAIStore = create((set, get) => {
  // Load initial settings
  const storedKey = localStorage.getItem('taskflow-gemini-key') || '';

  const initialWelcome = {
    id: generateId(),
    role: 'assistant',
    content: `أهلاً بك في مساعد **TaskFlow** الذكي! 🤖✨\n\nأنا هنا لمساعدتك على إدارة مهامك وزيادة إنتاجيتك. \n\nيمكنك البدء بطلب أحد الإجراءات السريعة بالأسفل، أو التحدث معي مباشرة!`,
    timestamp: new Date().toISOString(),
    metadata: null
  };

  return {
    isOpen: false,
    messages: [initialWelcome],
    apiKey: storedKey,
    isLoading: false,

    setIsOpen: (isOpen) => set({ isOpen }),
    
    setApiKey: (key) => {
      localStorage.setItem('taskflow-gemini-key', key);
      set({ apiKey: key });
    },

    clearMessages: () => set({ messages: [initialWelcome] }),

    // Execute subtask generation locally for a given task ID
    triggerLocalTaskBreakdown: (taskId) => {
      const tasks = useTaskStore.getState().tasks;
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      set({ isLoading: true });

      setTimeout(() => {
        const response = generateTaskBreakdownResponse(task);
        const assistantMessage = {
          id: generateId(),
          role: 'assistant',
          content: response.content,
          timestamp: new Date().toISOString(),
          metadata: response.metadata
        };
        set(state => ({
          messages: [...state.messages, assistantMessage],
          isLoading: false
        }));
      }, 600);
    },

    sendMessage: async (text) => {
      if (!text.trim()) return;

      const userMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: new Date().toISOString()
      };

      set(state => ({
        messages: [...state.messages, userMessage],
        isLoading: true
      }));

      const apiKey = get().apiKey;
      const tasks = useTaskStore.getState().tasks;
      const projects = useProjectStore.getState().projects;

      // Check if we can use Google Gemini API
      if (apiKey) {
        try {
          // Prepare clean context of active tasks/projects to send to Gemini
          const taskContext = tasks.map(t => ({
            title: t.title,
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate,
            projectName: projects.find(p => p.id === t.projectId)?.name || 'General'
          }));

          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `You are an AI Productivity Assistant built inside the "TaskFlow" task management app. 
You can understand and write code/markdown/tables. The user interface and user preferences are in Arabic, so write your response primarily in friendly, professional Arabic.
Here is the user's current project and task data:
Projects: ${JSON.stringify(projects.map(p => ({ id: p.id, name: p.name })))}
Tasks: ${JSON.stringify(taskContext)}

User prompt: "${text}"

Provide a direct, helpful, and highly context-aware response. If the user asks to schedule backlog tasks, or break down a task, write a clear guide or schedule. Return only your markdown response. Keep it concise.`
                    }
                  ]
                }
              ]
            })
          });

          if (!response.ok) {
            throw new Error('Gemini API call failed');
          }

          const data = await response.json();
          const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم أستطع معالجة الرد، يرجى المحاولة مرة أخرى.';

          // Post-process the response text to see if Gemini recommended scheduling or breaking down tasks, 
          // and auto-attach metadata so the user gets interactive buttons!
          let metadata = null;
          if (text.includes('جدولة') || text.includes('متراكم') || text.includes('backlog')) {
            // Build local schedule actions as backup helper
            const overdue = tasks.filter(t => t.status !== 'done').slice(0, 5);
            const actions = overdue.map((t, idx) => {
              const date = new Date();
              date.setDate(date.getDate() + Math.floor(idx / 2));
              return { taskId: t.id, title: t.title, newDueDate: date.toISOString().split('T')[0] };
            });
            metadata = { type: 'schedule_backlog', schedule: actions };
          } else if (text.includes('تفكيك') || text.includes('تجزئة')) {
            const active = tasks.find(t => t.status !== 'done');
            if (active) {
              metadata = {
                type: 'add_subtasks',
                taskId: active.id,
                taskTitle: active.title,
                subtasks: ['الخطوة الأولى المخصصة', 'الخطوة الثانية المخصصة', 'المراجعة والاختبار النهائي']
              };
            }
          }

          const assistantMessage = {
            id: generateId(),
            role: 'assistant',
            content: responseText,
            timestamp: new Date().toISOString(),
            metadata: metadata
          };

          set(state => ({
            messages: [...state.messages, assistantMessage],
            isLoading: false
          }));

        } catch (error) {
          console.error(error);
          // Fallback to local response on network or API key error
          const localResponse = generateLocalSmartResponse(text, tasks, projects);
          const assistantMessage = {
            id: generateId(),
            role: 'assistant',
            content: `*(تم التراجع للمساعد المحلي بسبب خطأ في اتصال الـ API)*\n\n` + localResponse.content,
            timestamp: new Date().toISOString(),
            metadata: localResponse.metadata
          };
          set(state => ({
            messages: [...state.messages, assistantMessage],
            isLoading: false
          }));
        }
      } else {
        // Run internal rule-based parser
        setTimeout(() => {
          const localResponse = generateLocalSmartResponse(text, tasks, projects);
          const assistantMessage = {
            id: generateId(),
            role: 'assistant',
            content: localResponse.content,
            timestamp: new Date().toISOString(),
            metadata: localResponse.metadata
          };
          set(state => ({
            messages: [...state.messages, assistantMessage],
            isLoading: false
          }));
        }, 500);
      }
    }
  };
});
