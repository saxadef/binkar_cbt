import React, { useCallback, useState } from 'react';
import { useEditor, EditorContent, Extension } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import TextAlign from '@tiptap/extension-text-align';
import FontFamily from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { 
  Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, 
  AlignRight, AlignJustify, List, ListOrdered, Table as TableIcon, ImageIcon, X
} from 'lucide-react';

export type FontSizeOptions = {
  types: string[];
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (size: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    };
  }
}

export const FontSize = Extension.create<FontSizeOptions>({
  name: 'fontSize',
  addOptions() {
    return {
      types: ['textStyle'],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize.replace(/['"]+/g, ''),
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize }).run();
      },
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run();
      },
    };
  },
});

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  label?: string;
}

export default function RichTextEditor({ value, onChange, placeholder = "Ketik di sini...", label }: RichTextEditorProps) {
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ HTMLAttributes: { referrerPolicy: 'no-referrer' } }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ['heading', 'paragraph'], defaultAlignment: 'left' }),
      TextStyle,
      FontFamily,
      FontSize,
      Underline,
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'w-full prose prose-sm max-w-none focus:outline-none min-h-[120px] px-4 py-3',
      },
      handlePaste: (view, event, slice) => {
        const items = Array.from(event.clipboardData?.items || []);
        for (const item of items) {
          if (item.type.indexOf('image') === 0) {
            event.preventDefault();
            const file = item.getAsFile();
            if (file) uploadImageToDrive(file, view);
            return true;
          }
        }
        return false;
      },
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0];
          if (file.type.indexOf('image') === 0) {
            event.preventDefault();
            uploadImageToDrive(file, view);
            return true;
          }
        }
        return false;
      }
    },
  });

  const uploadImageToDrive = async (file: File, view: any) => {
    let appsScriptUrl = '';
    try {
      const savedSettings = localStorage.getItem('cbt_cms_settings');
      if(savedSettings) appsScriptUrl = JSON.parse(savedSettings).appsScriptUrl || '';
    } catch(e) {}
    
    if (!appsScriptUrl) {
      alert('Silakan masukkan URL Web App Apps Script Anda di menu Pengaturan terlebih dahulu untuk otomatisasi Google Drive langsung.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderType', 'image');
    formData.append('fileName', 'RichText_PasteDrop_' + file.name);
    formData.append('appsScriptUrl', appsScriptUrl);
    const token = localStorage.getItem('cbt_auth_token') || localStorage.getItem('token');
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
            headers: { 'Authorization': `Bearer ${token || ''}` }
        });
        const data = await response.json();
        if (data.success && data.url) {
            const { schema } = view.state;
            const node = schema.nodes.image.create({ src: data.url });
            const transaction = view.state.tr.replaceSelectionWith(node);
            view.dispatch(transaction);
        } else {
            alert('Gagal mengunggah gambar yang dipaste: ' + data.message);
        }
    } catch (err) {
        console.error(err);
    }
  };

  const addImage = useCallback(() => {
    setShowImageModal(true);
  }, []);

  if (!editor) return null;

  const Button = ({ onClick, isActive = false, children, title }: any) => (
    <button
      type="button"
      onClick={onClick}
      className={`p-1.5 rounded text-slate-600 transition cursor-pointer ${isActive ? 'bg-blue-100 text-blue-600' : 'hover:bg-slate-200/60'}`}
      title={title}
    >
      {children}
    </button>
  );

  return (
    <div className="space-y-3 w-full">
      {label && (
        <label className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono">
          // {label}
        </label>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Editor Area */}
        <div className="border border-gray-200 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-blue-600 focus-within:border-blue-600 bg-white shadow-sm flex flex-col">
          {/* Editor Toolbar */}
          <div className="bg-slate-50 border-b border-gray-100 px-2 py-1.5 flex flex-wrap items-center gap-0.5">
            <select
              className="text-xs border-gray-300 rounded p-1"
              onChange={(e) => {
                if (e.target.value) {
                  editor.chain().focus().setFontFamily(e.target.value).run();
                } else {
                  editor.chain().focus().unsetFontFamily().run();
                }
              }}
            >
              <option value="">Font</option>
              <option value="Inter">Inter</option>
              <option value="Comic Sans MS, Comic Sans">Comic Sans</option>
              <option value="serif">Serif</option>
              <option value="monospace">Monospace</option>
            </select>
            
            <select
              className="text-xs border-gray-300 rounded p-1"
              onChange={(e) => {
                if (e.target.value) {
                  editor.chain().focus().setFontSize(e.target.value).run();
                } else {
                  editor.chain().focus().unsetFontSize().run();
                }
              }}
            >
              <option value="">Size</option>
              <option value="12px">12px</option>
              <option value="14px">14px</option>
              <option value="16px">16px</option>
              <option value="18px">18px</option>
              <option value="24px">24px</option>
            </select>
            
            <div className="w-px h-4 bg-gray-300 mx-1"></div>

            <Button onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Tebal (Bold)"><Bold size={14} /></Button>
            <Button onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Miring (Italic)"><Italic size={14} /></Button>
            <Button onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Garis Bawah (Underline)"><UnderlineIcon size={14} /></Button>
            
            <div className="w-px h-4 bg-gray-300 mx-1"></div>
            
            <Button onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Rata Kiri"><AlignLeft size={14} /></Button>
            <Button onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Rata Tengah"><AlignCenter size={14} /></Button>
            <Button onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Rata Kanan"><AlignRight size={14} /></Button>
            <Button onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor.isActive({ textAlign: 'justify' })} title="Rata Kiri Kanan"><AlignJustify size={14} /></Button>
            
            <div className="w-px h-4 bg-gray-300 mx-1"></div>
            
            <Button onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Daftar Tidak Berurutan (Bullet)"><List size={14} /></Button>
            <Button onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Daftar Berurutan (Numbering)"><ListOrdered size={14} /></Button>
            
            <div className="w-px h-4 bg-gray-300 mx-1"></div>
            
            <Button onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Sisipkan Tabel"><TableIcon size={14} /></Button>
            <Button onClick={addImage} title="Sisipkan Gambar"><ImageIcon size={14} /></Button>
          </div>
          
          <div className="flex-1 bg-white overflow-y-auto max-h-[300px]">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="border border-gray-100 bg-gray-50/80 rounded-xl p-4 h-full min-h-[200px] overflow-y-auto">
          <p className="text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider select-none border-b pb-2">// Live HTML Preview</p>
          {value.trim() && value !== '<p></p>' ? (
            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: value }} />
          ) : (
            <div className="flex items-center justify-center h-[100px] text-gray-400 italic text-xs">
              Belum ada konten untuk dipratinjau.
            </div>
          )}
        </div>
      </div>

      {showImageModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm overflow-hidden flex flex-col">
            <div className="bg-gray-50 border-b border-gray-100 px-4 py-3 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">Sisipkan Gambar</h3>
              <button onClick={() => { setShowImageModal(false); setImageUrl(''); }} className="text-gray-400 hover:text-gray-600">
                 <X size={16} />
              </button>
            </div>
            <div className="p-4 space-y-3">
               <div>
                 <label className="block text-xs font-semibold text-gray-600 mb-1">URL Gambar</label>
                 <input 
                   type="text" 
                   value={imageUrl} 
                   onChange={(e) => setImageUrl(e.target.value)} 
                   className="w-full border border-gray-300 rounded px-3 py-2 text-sm" 
                   placeholder="https://..." 
                 />
               </div>
               <div className="text-center text-[10px] text-gray-400 uppercase tracking-widest font-bold">atau</div>
               <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Unggah File (Akan diunggah ke Drive)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={async (e) => {
                       const file = e.target.files?.[0];
                       if(file) {
                         let appsScriptUrl = '';
                         try {
                           const savedSettings = localStorage.getItem('cbt_cms_settings');
                           if(savedSettings) appsScriptUrl = JSON.parse(savedSettings).appsScriptUrl || '';
                         } catch(e) {}
                         
                         if (!appsScriptUrl) {
                           alert('Silakan masukkan URL Web App Apps Script Anda di menu Pengaturan terlebih dahulu untuk otomatisasi Google Drive langsung.');
                           return;
                         }

                         const formData = new FormData();
                         formData.append('file', file);
                         formData.append('folderType', 'image');
                         formData.append('fileName', 'RichText_' + file.name);
                         formData.append('appsScriptUrl', appsScriptUrl);
                         const token = localStorage.getItem('cbt_auth_token') || localStorage.getItem('token');
                         
                         try {
                             alert('Sedang mengunggah gambar...');
                             const response = await fetch('/api/upload', {
                                 method: 'POST',
                                 body: formData,
                                 headers: { 'Authorization': `Bearer ${token || ''}` }
                             });
                             const data = await response.json();
                             if (data.success) {
                                 setImageUrl(data.url);
                                 alert('Gambar berhasil diunggah!');
                             } else {
                                 alert('Gagal mengunggah: ' + data.message);
                             }
                         } catch (err) {
                             alert('Error saat mengunggah gambar.');
                         }
                       }
                    }} 
                    className="text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" 
                  />
               </div>
               {imageUrl && (
                 <div className="mt-3 border rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center p-2 h-32">
                   <img src={imageUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                 </div>
               )}
            </div>
            <div className="p-3 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
               <button 
                 onClick={() => { setShowImageModal(false); setImageUrl(''); }} 
                 className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition"
               >
                 Batal
               </button>
               <button 
                 onClick={() => {
                   if (imageUrl && editor) {
                     editor.chain().focus().setImage({ src: imageUrl }).run();
                     setShowImageModal(false);
                     setImageUrl('');
                   } else {
                     console.log('Image URL or editor is missing');
                   }
                 }} 
                 className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
               >
                 Sisipkan
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
