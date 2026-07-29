import React from 'react';
import { ChevronRight, ChevronDown, Folder, File } from 'lucide-react';

export interface ExplorerNode {
  id: string;
  label: string;
  type: 'folder' | 'leaf';
  icon?: React.ReactNode;
  children?: ExplorerNode[];
}

interface FileExplorerTreeProps {
  data: ExplorerNode[];
  selectedPath: string[];
  onSelect: (path: string[]) => void;
  basePath?: string[];
}

export const FileExplorerTree = React.memo(function FileExplorerTree({ data, selectedPath, onSelect, basePath = [] }: FileExplorerTreeProps) {
  return (
    <div className="w-full text-sm font-medium">
      {data.map((node) => {
        const currentPath = [...basePath, node.id];
        
        // A node is expanded if it is part of the selected path (i.e. selectedPath starts with currentPath)
        const isExpanded = currentPath.every((id, idx) => selectedPath[idx] === id);
        
        // A node is exactly selected if the paths are identical
        const isSelected = isExpanded && currentPath.length === selectedPath.length;

        return (
          <div key={node.id} className="flex flex-col">
            <button
              onClick={() => onSelect(currentPath)}
              className={`flex items-center gap-1.5 px-2 py-1.5 w-full text-left rounded-md transition-colors ${
                isSelected 
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-bold' 
                  : isExpanded 
                    ? 'text-slate-900 dark:text-slate-100 font-semibold' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-center w-4 h-4 shrink-0">
                {node.type === 'folder' && (
                  isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />
                )}
              </div>
              <div className="flex items-center justify-center w-4 h-4 shrink-0 opacity-70">
                {node.icon ? node.icon : (node.type === 'folder' ? <Folder className="w-3.5 h-3.5" /> : <File className="w-3.5 h-3.5" />)}
              </div>
              <span className="truncate">{node.label}</span>
            </button>

            {/* Recursively render children if this folder is expanded and has children */}
            {isExpanded && node.children && node.children.length > 0 && (
              <div className="pl-4 ml-2 border-l border-slate-200 dark:border-slate-700/50 mt-1 space-y-0.5">
                <FileExplorerTree 
                  data={node.children} 
                  selectedPath={selectedPath} 
                  onSelect={onSelect} 
                  basePath={currentPath} 
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
});
