/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center gap-1">
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="p-1.5 border border-gray-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
      >
        <ChevronLeft size={14} />
      </button>
      <span className="text-[10px] text-gray-500 font-bold font-mono px-2 uppercase tracking-wider">
        {currentPage} / {totalPages}
      </span>
      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="p-1.5 border border-gray-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
