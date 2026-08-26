import React, { useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { BookOpen, Database, Cpu, Network, FileText, ChevronRight } from 'lucide-react';

export default function CoursesCatalog() {
  const { courses, fetchCourses, selectCourse } = useUserStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleStartCourse = (course) => {
    selectCourse(course);
    navigate(`/courses/${course.id}`);
  };

  const getCourseIcon = (courseId) => {
    switch (courseId) {
      case 'sql': return <Database size={24} className="text-blue-500" />;
      case 'os': return <Cpu size={24} className="text-purple-500" />;
      case 'dbms': return <Database size={24} className="text-green-500" />;
      case 'cn': return <Network size={24} className="text-yellow-500" />;
      default: return <BookOpen size={24} className="text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      <Header />

      <main className="max-w-7xl mx-auto px-2 py-3">
        {/* Course Intro Banner */}
        <div className="mb-4 text-center md:text-left max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-light-text dark:text-dark-text">
            Core Computer Science Curriculum
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Strengthen your foundational knowledge in Database systems, Operating Systems, Networking, and SQL. Read study modules, test commands in direct terminal sandboxes, and verify your knowledge with multiple-choice questions.
          </p>
        </div>

        {/* Courses grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {courses.map((course) => (
            <div
              key={course.id}
              className="p-3 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-2xl shadow-md flex flex-col justify-between hover:translate-y-[-2px] hover:shadow-lg transition-all duration-300"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-gray-50 dark:bg-dark-bg/60 rounded-2xl border border-gray-200 dark:border-dark-accent/10">
                    {getCourseIcon(course.id)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-light-primary dark:text-dark-accent">
                      CS Academy
                    </span>
                    <h2 className="text-lg font-bold text-light-text dark:text-dark-text leading-tight">
                      {course.title}
                    </h2>
                  </div>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
                  {course.description}
                </p>

                {/* Course outline properties */}
                <div className="flex items-center gap-4 text-xs font-semibold text-gray-400 mb-6">
                  <span className="flex items-center gap-1">
                    <FileText size={14} /> {course.modules?.length || 0} Modules
                  </span>
                  <span>•</span>
                  <span>Includes MCQs & Interactive Sandboxes</span>
                </div>
              </div>

              <button
                onClick={() => handleStartCourse(course)}
                className="w-full py-2.5 bg-gradient-to-r from-light-primary to-blue-600 dark:from-dark-cardDark dark:to-dark-cardMedium hover:opacity-95 text-white font-bold rounded-2xl flex items-center justify-center gap-1 shadow-md transition-all text-sm"
              >
                Enter Course Workspace <ChevronRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
