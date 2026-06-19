import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Send } from 'lucide-react';
import { FortuneRequest } from '../types/fortune';
import { useAuth } from '../context/AuthContext';

interface FortuneFormProps {
  onSubmit: (data: FortuneRequest) => Promise<void>;
  isLoading: boolean;
}

export const FortuneForm: React.FC<FortuneFormProps> = ({ onSubmit, isLoading }) => {
  const { user } = useAuth();
  const accountName = user?.displayName ?? '';
  const isNameLocked = accountName.length > 0;

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<FortuneRequest>({
    defaultValues: {
      name: '',
      date_of_birth: '',
      question: '',
    },
  });

  const [submitError, setSubmitError] = useState<string>('');

  // When signed in, keep the name field tied to the Google account name.
  useEffect(() => {
    if (isNameLocked) {
      setValue('name', accountName, { shouldValidate: true });
    }
  }, [isNameLocked, accountName, setValue]);

  const onSubmitForm = async (data: FortuneRequest) => {
    try {
      setSubmitError('');
      await onSubmit(data);
      // Preserve the locked account name; clear the rest of the form.
      reset({ name: accountName, date_of_birth: '', question: '' });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 w-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Fortune AI</h1>
      <p className="text-gray-600 mb-6">ค้นพบอนาคตของคุณด้วยการทำนายดวงด้วย AI</p>

      {submitError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            ชื่อ *
          </label>
          <input
            id="name"
            type="text"
            placeholder="กรอกชื่อ-นามสกุลของคุณ"
            readOnly={isNameLocked}
            {...register('name', {
              required: 'กรุณากรอกชื่อ',
              minLength: { value: 2, message: 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร' },
            })}
            className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition ${
              isNameLocked ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''
            }`}
          />
          {isNameLocked ? (
            <p className="text-xs text-gray-500 mt-1">🔒 ใช้ชื่อจากบัญชี Google ของคุณ</p>
          ) : (
            errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-1">
            วันเกิด *
          </label>
          <input
            id="date_of_birth"
            type="date"
            {...register('date_of_birth', {
              required: 'กรุณาเลือกวันเกิด',
            })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
          />
          {errors.date_of_birth && (
            <p className="text-red-500 text-sm mt-1">{errors.date_of_birth.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-1">
            คำถามของคุณ *
          </label>
          <textarea
            id="question"
            placeholder="คุณอยากรู้อะไรเกี่ยวกับอนาคตของคุณ?"
            rows={4}
            {...register('question', {
              required: 'กรุณากรอกคำถาม',
              minLength: { value: 5, message: 'คำถามต้องมีอย่างน้อย 5 ตัวอักษร' },
            })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition resize-none"
          />
          {errors.question && <p className="text-red-500 text-sm mt-1">{errors.question.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Send size={20} />
          {isLoading ? 'กำลังทำนายดวง...' : 'ดูคำทำนายของฉัน'}
        </button>
      </form>
    </div>
  );
};
