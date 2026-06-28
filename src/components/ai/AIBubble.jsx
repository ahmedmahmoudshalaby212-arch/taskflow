import React, { useState } from 'react';
import { useTaskStore } from '../../stores/useTaskStore';
import { useAIStore } from '../../stores/useAIStore';
import { Calendar, Plus, Check, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateId } from '../../utils/idGenerator';

// A simple but robust custom renderer for markdown tables, lists, and bold text
const renderMarkdown = (text) => {
  if (!text) return null;

  const lines = text.split('\n');
  const renderedElements = [];
  let currentTable = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Parse Tables: Lines starting with '|'
    if (line.startsWith('|')) {
      // Skip header delimiter line like | --- | --- |
      if (line.includes('---') || line.includes(':---')) {
        continue;
      }

      const cells = line.split('|')
        .map(cell => cell.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1); // Remove empty ends

      if (!currentTable) {
        currentTable = {
          headers: cells,
          rows: []
        };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    } else {
      // If table was collecting and we hit a non-table line, render it
      if (currentTable) {
        renderedElements.push(renderTable(currentTable, renderedElements.length));
        currentTable = null;
      }
    }

    // Parse Headers: e.g., '### Header'
    if (line.startsWith('###')) {
      renderedElements.push(
        <h4 key={i} className="text-sm font-bold text-surface-900 dark:text-white mt-3 mb-1">
          {line.replace('###', '').trim()}
        </h4>
      );
      continue;
    }
    
    if (line.startsWith('##')) {
      renderedElements.push(
        <h3 key={i} className="text-base font-extrabold text-surface-900 dark:text-white mt-4 mb-2">
          {line.replace('##', '').trim()}
        </h3>
      );
      continue;
    }

    // Parse Lists: starting with '-', '*', '📍', '⚡'
    if (line.startsWith('-') || line.startsWith('*') || line.startsWith('📍') || line.startsWith('⚡')) {
      const bullet = line.slice(0, 1);
      const cleanContent = line.substring(1).trim();
      renderedElements.push(
        <div key={i} className="flex items-start gap-2 text-sm pl-2 my-1 text-surface-700 dark:text-surface-300">
          <span className="text-primary-500 flex-shrink-0 mt-1">{bullet === '-' || bullet === '*' ? '•' : bullet}</span>
          <span>{parseInlineBold(cleanContent)}</span>
        </div>
      );
      continue;
    }

    // Parse numbered lists like 1. Title
    const numMatch = line.match(/^(\d+)\.\s(.*)/);
    if (numMatch) {
      renderedElements.push(
        <div key={i} className="flex items-start gap-2 text-sm pl-2 my-1 text-surface-700 dark:text-surface-300">
          <span className="font-bold text-primary-500 flex-shrink-0">{numMatch[1]}.</span>
          <span>{parseInlineBold(numMatch[2])}</span>
        </div>
      );
      continue;
    }

    // Parse normal paragraphs
    if (line !== '') {
      renderedElements.push(
        <p key={i} className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed mb-2">
          {parseInlineBold(line)}
        </p>
      );
    }
  }

  // Handle table at the end of the text
  if (currentTable) {
    renderedElements.push(renderTable(currentTable, renderedElements.length));
  }

  return <div className="space-y-1.5">{renderedElements}</div>;
};

// Parse **bold text**
const parseInlineBold = (text) => {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index} className="font-bold text-surface-900 dark:text-white">{part}</strong>;
    }
    return part;
  });
};

// Render custom tables beautifully
const renderTable = (tableData, key) => {
  return (
    <div key={key} className="overflow-x-auto my-3 rounded-lg border border-surface-200 dark:border-surface-800 shadow-sm">
      <table className="min-w-full divide-y divide-surface-200 dark:divide-surface-800 text-xs">
        <thead className="bg-surface-50 dark:bg-surface-800/50">
          <tr>
            {tableData.headers.map((h, i) => (
              <th key={i} className="px-3 py-2 text-left font-semibold text-surface-700 dark:text-surface-300 border-r border-surface-200 dark:border-surface-800 last:border-r-0">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-200 dark:divide-surface-800 bg-white dark:bg-surface-900">
          {tableData.rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/20">
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="px-3 py-2 text-surface-600 dark:text-surface-400 border-r border-surface-200 dark:border-surface-800 last:border-r-0 whitespace-nowrap">
                  {parseInlineBold(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AIBubble = ({ message }) => {
  const { role, content, metadata } = message;
  const isAssistant = role === 'assistant';
  const updateTask = useTaskStore(s => s.updateTask);
  const triggerLocalTaskBreakdown = useAIStore(s => s.triggerLocalTaskBreakdown);

  const [applied, setApplied] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  // Apply backlog catch-up schedule to task store
  const handleApplySchedule = async () => {
    if (!metadata?.schedule) return;
    setLoadingAction(true);
    try {
      metadata.schedule.forEach(action => {
        updateTask(action.taskId, { dueDate: action.newDueDate });
      });
      toast.success('تمت إعادة جدولة المهام المتأخرة بنجاح!');
      setApplied(true);
    } catch (err) {
      toast.error('حدث خطأ أثناء جدولة المهام.');
    } finally {
      setLoadingAction(false);
    }
  };

  // Add subtasks to task store
  const handleAddSubtasks = async () => {
    if (!metadata?.taskId || !metadata?.subtasks) return;
    setLoadingAction(true);
    try {
      const task = useTaskStore.getState().tasks.find(t => t.id === metadata.taskId);
      if (task) {
        const existingSubtasks = task.subtasks || [];
        const newSubtasks = metadata.subtasks.map(title => ({
          id: generateId(),
          title,
          completed: false
        }));
        
        updateTask(metadata.taskId, {
          subtasks: [...existingSubtasks, ...newSubtasks]
        });
        toast.success(`تمت إضافة المهام الفرعية لـ "${task.title}"`);
        setApplied(true);
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء إضافة المهام الفرعية.');
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div className={`flex gap-3 max-w-[85%] ${isAssistant ? 'self-start' : 'self-end flex-row-reverse'}`}>
      {/* Bot Icon */}
      {isAssistant && (
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-violet-500 flex items-center justify-center text-white flex-shrink-0 shadow-md">
          <Sparkles size={14} className="animate-pulse" />
        </div>
      )}

      <div className="flex flex-col gap-2">
        {/* Message bubble */}
        <div className={`p-4 rounded-2xl shadow-sm border ${
          isAssistant
            ? 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-800 text-surface-900 dark:text-white rounded-tl-sm'
            : 'bg-primary-600 border-primary-600 text-white rounded-tr-sm'
        }`}>
          {isAssistant ? renderMarkdown(content) : <p className="text-sm leading-relaxed">{content}</p>}
        </div>

        {/* Action Buttons for Interactive elements */}
        {isAssistant && metadata && !applied && (
          <div className="flex flex-wrap gap-2 mt-1">
            {/* 1. Schedule Backlog */}
            {metadata.type === 'schedule_backlog' && (
              <button
                onClick={handleApplySchedule}
                disabled={loadingAction}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-900/60 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {loadingAction ? <Loader2 size={12} className="animate-spin" /> : <Calendar size={12} />}
                تطبيق خطة الجدولة المقترحة
              </button>
            )}

            {/* 2. Select task to break down */}
            {metadata.type === 'select_task_breakdown' && metadata.tasks && (
              <div className="flex flex-col gap-1 w-full max-w-xs">
                <span className="text-[10px] font-bold text-surface-400 uppercase tracking-wider">اختر مهمة لتفكيكها:</span>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      triggerLocalTaskBreakdown(e.target.value);
                    }
                  }}
                  defaultValue=""
                  className="w-full text-xs bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-lg p-2 text-surface-700 dark:text-surface-300"
                >
                  <option value="" disabled>-- اختر المهمة --</option>
                  {metadata.tasks.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            )}

            {/* 3. Add generated subtasks */}
            {metadata.type === 'add_subtasks' && (
              <button
                onClick={handleAddSubtasks}
                disabled={loadingAction}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/60 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {loadingAction ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                إدراج كمهام فرعية داخل المهمة
              </button>
            )}
          </div>
        )}

        {/* Action success badge */}
        {applied && (
          <div className="flex items-center gap-1 text-[11px] font-bold text-green-600 dark:text-green-400 mt-1 pl-1">
            <Check size={12} />
            تم تطبيق الإجراء بنجاح!
          </div>
        )}
      </div>
    </div>
  );
};
