/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  Upload, 
  Plus, 
  Trash2, 
  Save, 
  Download, 
  Eye, 
  EyeOff,
  Waves,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Table as TableIcon,
  Search, 
  Filter, 
  FileImage, 
  Settings, 
  X, 
  Info 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Student } from './types';
import { calculateBMI, getBMIStatus, getAge, evaluateMotorSkills } from './lib/utils';
import { extractStudentsFromDocument } from './lib/gemini';
import { resizeImage } from './lib/image';
import { processExcel, processWord, fileToBase64, exportToExcel } from './lib/fileProcessor';
import { FitnessConfig, DEFAULT_FITNESS_CONFIG } from './lib/standards';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list'>('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [fitnessConfig, setFitnessConfig] = useState<FitnessConfig>(DEFAULT_FITNESS_CONFIG);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recalculate evaluations when config changes
  useEffect(() => {
    setStudents(prev => prev.map(s => ({
      ...s,
      fitnessRating: evaluateMotorSkills(s, fitnessConfig)
    })));
  }, [fitnessConfig]);

  // Stats calculation
  const totalStudents = students.length;
  const normalBMICount = students.filter(s => s.bmi && getBMIStatus(s.bmi, s.birthDate, s.gender) === 'Bình thường').length;
  const canSwimCount = students.filter(s => s.canSwim).length;
  const healthAlerts = students.filter(s => s.eyeCondition && s.eyeCondition !== 'Bình thường').length;

  const handleAddStudent = () => {
    const newStudent: Student = {
      id: crypto.randomUUID(),
      stt: students.length + 1,
      name: 'Học sinh mới',
      gender: 'Nam',
      birthDate: '2016-01-01',
      canSwim: false,
      eyeCondition: 'Bình thường',
      healthStatus: 'Tốt',
    };
    setStudents([...students, newStudent]);
    setActiveTab('list');
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const handleUpdateStudent = (id: string, updates: Partial<Student>) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        const updated = { ...s, ...updates };
        // Recalculate BMI if weight or height changed
        if (updates.weight !== undefined || updates.height !== undefined || updates.birthDate !== undefined) {
          updated.bmi = calculateBMI(updated.weight, updated.height);
          if (updated.bmi) {
            updated.bmiStatus = getBMIStatus(updated.bmi, updated.birthDate, updated.gender);
          }
        }
        // Recalculate motor skills evaluation if relevant fields changed
        if (
          updates.sitUps !== undefined || 
          updates.longJump !== undefined || 
          updates.sprint30m !== undefined ||
          updates.handgrip !== undefined ||
          updates.shuttleRun !== undefined ||
          updates.enduranceRun !== undefined ||
          updates.birthDate !== undefined ||
          updates.gender !== undefined
        ) {
          updated.fitnessRating = evaluateMotorSkills(updated, fitnessConfig);
        }
        return updated;
      }
      return s;
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      let extracted: Partial<Student>[] = [];
      const fileType = file.type;
      const fileName = file.name.toLowerCase();

      if (fileType.includes('image')) {
        let base64 = await fileToBase64(file);
        base64 = await resizeImage(base64);
        extracted = await extractStudentsFromDocument(base64, 'image');
      } else if (fileType === 'application/pdf') {
        const base64 = await fileToBase64(file);
        extracted = await extractStudentsFromDocument(base64, 'pdf');
      } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileType.includes('spreadsheet')) {
        const jsonData = await processExcel(file);
        extracted = await extractStudentsFromDocument(jsonData, 'json');
      } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc') || fileType.includes('word')) {
        const textData = await processWord(file);
        extracted = await extractStudentsFromDocument(textData, 'text');
      } else {
        alert("Định dạng file không được hỗ trợ. Vui lòng chọn Ảnh, Excel, Word hoặc PDF.");
        setIsUploading(false);
        return;
      }

      const newStudents: Student[] = extracted.map((s, index) => {
        const student: Student = {
          id: crypto.randomUUID(),
          stt: students.length + index + 1,
          idNumber: s.idNumber || '',
          name: s.name || '',
          gender: (s.gender as any) || 'Nam',
          birthDate: s.birthDate || '2016-01-01',
          weight: s.weight || undefined,
          height: s.height || undefined,
          bmi: calculateBMI(s.weight, s.height),
          canSwim: !!s.canSwim,
          eyeCondition: s.eyeCondition || 'Bình thường',
          healthStatus: s.healthStatus || 'Tốt',
          handgrip: s.handgrip || undefined,
          sitUps: s.sitUps || undefined,
          longJump: s.longJump || undefined,
          sprint30m: s.sprint30m || undefined,
          shuttleRun: s.shuttleRun || undefined,
          enduranceRun: s.enduranceRun || undefined,
        };
        
        if (student.bmi) {
          student.bmiStatus = getBMIStatus(student.bmi, student.birthDate, student.gender);
        }
        student.fitnessRating = evaluateMotorSkills(student, fitnessConfig);
        
        return student;
      });
      setStudents([...students, ...newStudents]);
      setActiveTab('list');
    } catch (error) {
      console.error("File processing error:", error);
      alert("Lỗi khi xử lý file. Vui lòng thử lại.");
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleExportExcel = () => {
    if (students.length === 0) {
      alert("Không có dữ liệu để xuất.");
      return;
    }

    const exportData = students.map(s => ({
      'STT': s.stt,
      'Mã Định Danh': s.idNumber || '',
      'Họ Và Tên': s.name,
      'Giới Tính': s.gender,
      'Ngày Sinh': s.birthDate,
      'Cân Nặng (kg)': s.weight || '',
      'Chiều Cao (cm)': s.height || '',
      'BMI': s.bmi || '',
      'Trạng Thái BMI': s.bmiStatus || '',
      'Lực Bóp Tay (kg)': s.handgrip || '',
      'Gập Bụng (lần/30s)': s.sitUps || '',
      'Bật Xa (cm)': s.longJump || '',
      'Chạy 30m (s)': s.sprint30m || '',
      'Chạy Con Thoi (s)': s.shuttleRun || '',
      'Chạy Bền (m/5p)': s.enduranceRun || '',
      'Xếp Loại Thể Lực': s.fitnessRating || '',
      'Biết Bơi': s.canSwim ? 'Có' : 'Không',
      'Tình Trạng Mắt': s.eyeCondition || '',
      'Tình Trạng Sức Khỏe': s.healthStatus || ''
    }));

    exportToExcel(exportData, `Danh_Sach_The_Luc_Hoc_Sinh_${new Date().toLocaleDateString('vi-VN').replace(/\//g, '-')}`);
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#4F46E5] p-2 rounded-lg text-white">
              <Activity size={24} />
            </div>
            <h1 className="font-bold text-lg leading-tight">Trợ lý Thể lực<br/><span className="text-[#6B7280] text-sm font-normal">Tiểu Học</span></h1>
          </div>
          
          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                activeTab === 'dashboard' ? "bg-[#EEF2FF] text-[#4F46E5]" : "text-[#4B5563] hover:bg-gray-50"
              )}
            >
              <Activity size={20} />
              <span className="font-medium">Tổng quan</span>
            </button>
            <button 
              onClick={() => setActiveTab('list')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                activeTab === 'list' ? "bg-[#EEF2FF] text-[#4F46E5]" : "text-[#4B5563] hover:bg-gray-50"
              )}
            >
              <Users size={20} />
              <span className="font-medium">Danh sách HS</span>
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <div className="bg-[#FFFBEB] p-4 rounded-xl border border-[#FEF3C7]">
            <p className="text-xs text-[#92400E] font-medium uppercase tracking-wider mb-1">Mẹo AI</p>
            <p className="text-xs text-[#B45309]">Tải lên ảnh chụp bảng danh sách để AI tự động điền dữ liệu.</p>
          </div>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
          >
            {isUploading ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Upload size={18} />
              </motion.div>
            ) : (
              <Upload size={18} />
            )}
            {isUploading ? "Đang xử lý..." : "Nhập từ File (AI)"}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*, .pdf, .xlsx, .xls, .docx, .doc" 
            onChange={handleFileUpload} 
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header */}
        <header className="px-8 py-6 flex items-center justify-between border-bottom border-[#E5E7EB] bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-[#111827]">
              {activeTab === 'dashboard' ? 'Bảng điều khiển' : 'Quản lý Học sinh'}
            </h2>
            <p className="text-[#6B7280] text-sm">
              {activeTab === 'dashboard' ? 'Chào buổi sáng, chúc thầy cô một ngày làm việc hiệu quả!' : 'Tổng số 20 học sinh trong danh sách'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setIsSettingsOpen(true)}
                className="bg-white border border-[#E5E7EB] hover:bg-gray-50 text-[#374151] p-2 rounded-lg transition-colors"
                title="Cấu hình đánh giá"
             >
                <Settings size={20} />
             </button>
             <button 
                onClick={handleAddStudent}
                className="bg-white border border-[#E5E7EB] hover:bg-gray-50 text-[#374151] px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
             >
                <Plus size={18} />
                <span>Thêm học sinh</span>
             </button>
             <button className="bg-[#4F46E5] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-[#4338CA] transition-colors">
                Lưu toàn bộ
             </button>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {activeTab === 'dashboard' ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-6">
                <StatCard 
                  title="Tổng học sinh" 
                  value={totalStudents} 
                  icon={<Users className="text-[#4F46E5]" />} 
                  color="indigo"
                />
                <StatCard 
                  title="BMI Bình Thường" 
                  value={`${totalStudents ? Math.round((normalBMICount / totalStudents) * 100) : 0}%`} 
                  icon={<TrendingUp className="text-[#10B981]" />} 
                  color="emerald"
                  subtitle={`${normalBMICount} học sinh`}
                />
                <StatCard 
                  title="Tỷ lệ Biết Bơi" 
                  value={`${totalStudents ? Math.round((canSwimCount / totalStudents) * 100) : 0}%`} 
                  icon={<Waves className="text-[#0EA5E9]" />} 
                  color="sky"
                />
                <StatCard 
                  title="Cảnh báo Sức khỏe" 
                  value={healthAlerts} 
                  icon={<AlertCircle className="text-[#F59E0B]" />} 
                  color="amber"
                  subtitle="Vấn đề thị lực"
                />
              </div>

              {/* Analysis and Recent Actions */}
              <div className="grid grid-cols-3 gap-8">
                <div className="col-span-2 bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg">Phân bổ thể trạng (BMI)</h3>
                    <select className="bg-gray-50 border border-gray-200 text-sm rounded-lg p-1 px-3">
                      <option>Tất cả các khối</option>
                      <option>Khối 1</option>
                      <option>Khối 2</option>
                    </select>
                  </div>
                  
                  {students.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-[#9CA3AF]">
                      <FileImage size={48} className="mb-4 opacity-20" />
                      <p>Chưa có dữ liệu để phân tích</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                       <BMIBar label="Thiếu cân" count={students.filter(s => s.bmiStatus === 'Gầy (Thiếu cân)').length} total={totalStudents} color="#F87171" />
                       <BMIBar label="Bình thường" count={normalBMICount} total={totalStudents} color="#10B981" />
                       <BMIBar label="Nguy cơ béo phì" count={students.filter(s => s.bmiStatus === 'Nguy cơ béo phì').length} total={totalStudents} color="#FBBF24" />
                       <BMIBar label="Béo phì" count={students.filter(s => s.bmiStatus?.includes('Béo phì')).length} total={totalStudents} color="#EF4444" />
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm overflow-hidden flex flex-col">
                  <h3 className="font-bold text-lg mb-4">Hoạt động gần đây</h3>
                  <div className="flex-1 space-y-4">
                    {students.length > 0 ? students.slice(-4).reverse().map((s) => (
                      <div key={s.id} className="flex gap-3">
                        <div className="bg-indigo-50 p-2 rounded-full h-fit">
                          <Plus size={14} className="text-indigo-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Thêm học sinh: {s.name}</p>
                          <p className="text-xs text-gray-500">Vừa xong • Lớp {getAge(s.birthDate) - 5}</p>
                        </div>
                      </div>
                    )) : (
                      <p className="text-sm text-gray-400">Chưa có hoạt động nào</p>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('list')} className="mt-6 text-[#4F46E5] text-sm font-semibold flex items-center gap-1 hover:underline">
                    Xem tất cả <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
               {/* Table Actions */}
               <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Tìm kiếm tên, mã định danh..." 
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">
                      <Filter size={18} /> Lọc
                    </button>
                    <button 
                      onClick={handleExportExcel}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Download size={18} /> Xuất Excel
                    </button>
                  </div>
               </div>

               {/* Grid View */}
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead>
                       <tr className="bg-gray-50/50 text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-100">
                          <th className="px-6 py-4 font-semibold text-center">STT</th>
                          <th className="px-6 py-4 font-semibold">Thông tin HS</th>
                          <th className="px-4 py-4 font-semibold">Thể trạng</th>
                          <th className="px-4 py-4 font-semibold">Bóp tay (Kg)</th>
                          <th className="px-4 py-4 font-semibold">Gập bụng (/30s)</th>
                          <th className="px-4 py-4 font-semibold">Bật xa (cm)</th>
                          <th className="px-4 py-4 font-semibold">Chạy 30m (s)</th>
                          <th className="px-4 py-4 font-semibold">Con thoi (s)</th>
                          <th className="px-4 py-4 font-semibold">Bền 5p (m)</th>
                          <th className="px-6 py-4 font-semibold">Đánh giá TL</th>
                          <th className="px-4 py-4 font-semibold text-center">Bơi</th>
                          <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                       {students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((s, idx) => (
                         <tr key={s.id} className="hover:bg-gray-50/80 transition-colors group">
                           <td className="px-6 py-4 text-sm text-gray-500 text-center font-mono">{idx + 1}</td>
                           <td className="px-6 py-4">
                             <input 
                               type="text" 
                               value={s.name} 
                               onChange={(e) => handleUpdateStudent(s.id, { name: e.target.value })}
                               className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 w-full"
                             />
                             <div className="flex gap-2 text-[10px] text-gray-400 mt-1">
                                <span>{s.gender}</span>
                                <span>•</span>
                                <input 
                                  type="date" 
                                  value={s.birthDate} 
                                  onChange={(e) => handleUpdateStudent(s.id, { birthDate: e.target.value })}
                                  className="bg-transparent border-none p-0 focus:ring-0 text-[10px] w-20"
                                />
                             </div>
                           </td>
                           <td className="px-4 py-4">
                             <div className="flex flex-col gap-1">
                                <div className="text-xs font-mono font-bold text-indigo-600">BMI: {s.bmi || '--'}</div>
                                <BMIBadge status={s.bmiStatus} />
                             </div>
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.handgrip || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { handgrip: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-12 text-center"
                             />
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.sitUps || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { sitUps: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-12 text-center"
                             />
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.longJump || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { longJump: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-12 text-center"
                             />
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.sprint30m || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { sprint30m: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-12 text-center"
                             />
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.shuttleRun || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { shuttleRun: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-12 text-center"
                             />
                           </td>
                           <td className="px-4 py-4">
                             <input 
                               type="number" 
                               value={s.enduranceRun || ''} 
                               placeholder="--"
                               onChange={(e) => handleUpdateStudent(s.id, { enduranceRun: parseFloat(e.target.value) || undefined })}
                               className="bg-transparent border-none p-0 text-sm focus:ring-0 w-16 text-center"
                             />
                           </td>
                           <td className="px-6 py-4">
                             <FitnessBadge status={s.fitnessRating} />
                           </td>
                           <td className="px-4 py-4 text-center">
                             <button 
                               onClick={() => handleUpdateStudent(s.id, { canSwim: !s.canSwim })}
                               className={cn(
                                 "p-1.5 rounded-full transition-colors",
                                 s.canSwim ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-400"
                               )}
                             >
                               <Waves size={16} />
                             </button>
                           </td>
                           <td className="px-6 py-4 text-right">
                             <button 
                               onClick={() => handleDeleteStudent(s.id)}
                               className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                             >
                               <Trash2 size={18} />
                             </button>
                           </td>
                         </tr>
                       ))}
                       {students.length === 0 && (
                         <tr>
                            <td colSpan={11} className="py-20 text-center">
                               <div className="flex flex-col items-center justify-center text-[#9CA3AF]">
                                  <TableIcon size={48} className="mb-4 opacity-20" />
                                  <p className="font-medium">Chưa có học sinh nào</p>
                                  <p className="text-sm mt-1">Sử dụng nút "Nhập hàng loạt (AI)" hoặc "Thêm học sinh" để bắt đầu.</p>
                               </div>
                            </td>
                         </tr>
                       )}
                    </tbody>
                 </table>
               </div>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-indigo-50/50">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Settings size={20} />
                  <h3 className="font-bold text-lg">Cấu hình Đánh giá</h3>
                </div>
                <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <p className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg border border-blue-100 flex gap-2">
                  <Info size={18} className="text-blue-600 shrink-0" />
                  Thiết lập các tiêu chí để tính toán xếp loại "Tốt" và "Đạt" dựa trên % bài tập vượt chuẩn.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ngưỡng xếp loại "Tốt" (%)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        step="10"
                        value={fitnessConfig.excellentThreshold}
                        onChange={(e) => setFitnessConfig({...fitnessConfig, excellentThreshold: parseInt(e.target.value)})}
                        className="flex-1 h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <span className="w-12 text-center font-bold text-indigo-600">{fitnessConfig.excellentThreshold}%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">Học sinh cần đạt mức "Tốt" ít nhất {Math.round(fitnessConfig.excellentThreshold * 6 / 100)}/6 bài tập.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ngưỡng xếp loại "Đạt" (%)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        step="10"
                        value={fitnessConfig.passThreshold}
                        onChange={(e) => setFitnessConfig({...fitnessConfig, passThreshold: parseInt(e.target.value)})}
                        className="flex-1 h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <span className="w-12 text-center font-bold text-blue-600">{fitnessConfig.passThreshold}%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">Học sinh cần đạt mức "Đạt" trở lên ít nhất {Math.round(fitnessConfig.passThreshold * 6 / 100)}/6 bài tập.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Số bài tập tối thiểu để đánh giá</label>
                    <select 
                      value={fitnessConfig.minTestsToEval}
                      onChange={(e) => setFitnessConfig({...fitnessConfig, minTestsToEval: parseInt(e.target.value)})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6].map(n => (
                        <option key={n} value={n}>{n} bài tập</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold mt-4 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors"
                >
                  Áp dụng cấu hình
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon, color, subtitle }: { title: string, value: string | number, icon: React.ReactNode, color: 'indigo' | 'emerald' | 'sky' | 'amber', subtitle?: string }) {
  const colorClasses = {
    indigo: "bg-indigo-50 border-indigo-100",
    emerald: "bg-emerald-50 border-emerald-100",
    sky: "bg-sky-50 border-sky-100",
    amber: "bg-amber-50 border-amber-100"
  };

  return (
    <div className={cn("bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow")}>
      <div className="flex items-start justify-between">
        <div className={cn("p-3 rounded-xl border", colorClasses[color])}>
          {icon}
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-black">{value}</p>
          {subtitle && <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}

function BMIBar({ label, count, total, color }: { label: string, count: number, total: number, color: string }) {
  const percentage = total ? (count / total) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium">
        <span>{label}</span>
        <span className="text-gray-500">{count} HS • {Math.round(percentage)}%</span>
      </div>
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          style={{ backgroundColor: color }}
          className="h-full rounded-full"
        />
      </div>
    </div>
  );
}

function BMIBadge({ status }: { status?: string }) {
  if (!status) return <span className="text-gray-300">--</span>;
  
  const colors: Record<string, string> = {
    'Bình thường': "bg-emerald-50 text-emerald-700 border-emerald-100",
    'Gầy (Thiếu cân)': "bg-red-50 text-red-700 border-red-100",
    'Nguy cơ béo phì': "bg-amber-50 text-amber-700 border-amber-100",
    'Béo phì độ 1': "bg-orange-50 text-orange-700 border-orange-100",
    'Béo phì độ 2': "bg-red-100 text-red-800 border-red-200",
  };

  const defaultColor = "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-tight",
      colors[status] || defaultColor
    )}>
      {status}
    </span>
  );
}

function FitnessBadge({ status }: { status?: string }) {
  if (!status || status === 'Chưa đánh giá') return <span className="text-gray-300">--</span>;
  
  const colors: Record<string, string> = {
    'Tốt': "bg-indigo-50 text-indigo-700 border-indigo-100",
    'Đạt': "bg-blue-50 text-blue-700 border-blue-100",
    'Chưa đạt': "bg-red-50 text-red-700 border-red-100",
  };

  const defaultColor = "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-tight",
      colors[status] || defaultColor
    )}>
      {status}
    </span>
  );
}
