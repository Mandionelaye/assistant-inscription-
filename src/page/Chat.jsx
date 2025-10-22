import React, { useState } from 'react'
import ChatSidebar from '../components/ChatSidebar';
import Chatbot from '../components/Chatbot';
import ChatHeader from '../components/ChatHeader';

export default function Chat() {
   const [theme, setTheme] = useState('light');
   const [sidebarOpen, setSidebarOpen] = useState(true);
    const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };
    return (
      <div className="flex max-w-7xl mx-auto bg-white dark:bg-gray-900 shadow-2xl">
         <ChatSidebar
          isOpen={sidebarOpen} 
          onToggleTheme={toggleTheme}
          isDark={theme === 'dark'}
        />
         <div className="flex-1 h-screen flex flex-col bg-gray-50 dark:bg-gray-900" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23${theme === 'dark' ? 'ffffff' : '000000'}' fill-opacity='${theme === 'dark' ? '0.05' : '0.03'}'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }}>

           <ChatHeader
            onToggleTheme={toggleTheme}
            isDark={theme === 'dark'}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            showBackButton={!sidebarOpen}
          />

             <Chatbot />
             
        </div>
      </div>
    );
}
