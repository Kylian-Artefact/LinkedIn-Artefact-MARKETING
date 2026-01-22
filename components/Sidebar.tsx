import React, { useState } from 'react';
import { HistoryItem } from '../types';
import { MessageSquare, PlusCircle, Trash2, Clock, Edit3, Check, X } from 'lucide-react';

interface SidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onNew: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onRename: (id: string, newName: string) => void;
  selectedId?: string;
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    history, 
    onSelect, 
    onNew, 
    onDelete, 
    onRename,
    selectedId, 
    isOpen, 
    toggleSidebar 
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const startEditing = (item: HistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditName(item.topic);
  };

  const cancelEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
    setEditName('');
  };

  const saveEditing = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editName.trim()) {
        onRename(id, editName.trim());
    }
    setEditingId(null);
  };

  return (
    <>
        {/* Mobile Toggle Overlay */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                onClick={toggleSidebar}
            />
        )}

        <div className={`
            fixed top-20 left-0 bottom-0 z-40 bg-gray-900 border-r border-gray-800 transition-all duration-300 ease-in-out flex flex-col
            ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0 lg:-translate-x-full'} 
            lg:relative lg:top-0 lg:h-[calc(100vh-80px)] lg:translate-x-0 lg:w-72
        `}>
            
            {/* New Post Button */}
            <div className="p-4 border-b border-gray-800">
                <button
                    onClick={() => { onNew(); if (window.innerWidth < 1024) toggleSidebar(); }}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors shadow-lg shadow-blue-900/20"
                >
                    <PlusCircle className="w-4 h-4" />
                    Nouvelle Discussion
                </button>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-gray-700">
                <div className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Vos Conversations
                </div>
                
                {history.length === 0 && (
                    <div className="text-center py-8 px-4 text-gray-600 text-sm">
                        Aucun historique.
                    </div>
                )}

                {history.map((item) => (
                    <div 
                        key={item.id}
                        onClick={() => { if(editingId !== item.id) { onSelect(item); if (window.innerWidth < 1024) toggleSidebar(); } }}
                        className={`
                            group relative p-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent
                            ${selectedId === item.id 
                                ? 'bg-gray-800 text-white border-gray-700 shadow-sm' 
                                : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'}
                        `}
                    >
                        {editingId === item.id ? (
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                <input 
                                    type="text" 
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="bg-gray-950 text-white text-sm rounded px-2 py-1 w-full border border-gray-600 focus:border-blue-500 outline-none"
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') saveEditing(item.id, e as any);
                                        if (e.key === 'Escape') cancelEditing(e as any);
                                    }}
                                />
                                <button onClick={(e) => saveEditing(item.id, e)} className="text-green-500 hover:text-green-400">
                                    <Check className="w-4 h-4" />
                                </button>
                                <button onClick={(e) => cancelEditing(e)} className="text-red-500 hover:text-red-400">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="pr-12">
                                    <h4 className="text-sm font-medium line-clamp-1 mb-1 text-gray-200" title={item.topic}>
                                        {item.topic}
                                    </h4>
                                    <p className="text-[10px] text-gray-500 flex items-center gap-2">
                                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                                    </p>
                                </div>
                                
                                <div className="absolute right-2 top-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800/80 rounded">
                                    <button
                                        onClick={(e) => startEditing(item, e)}
                                        className="p-1.5 hover:text-blue-400 text-gray-400 transition-colors"
                                        title="Renommer"
                                    >
                                        <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                        onClick={(e) => onDelete(item.id, e)}
                                        className="p-1.5 hover:text-red-400 text-gray-400 transition-colors"
                                        title="Supprimer"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    </>
  );
};

export default Sidebar;