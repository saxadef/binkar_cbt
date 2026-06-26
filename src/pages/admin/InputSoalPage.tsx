/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { questionService, packageService } from "../../services/api";
import {
  Question,
  QuestionType,
  QuestionDifficulty,
  QuestionPackage,
} from "../../types";
import {
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Save,
  FileText,
  ChevronLeft,
  Image,
  HelpCircle,
  Check,
  Sparkles,
  Code,
} from "lucide-react";
import RichTextEditor from "../../components/RichTextEditor";
import { API_CONFIG } from "../../config/api.config";

interface InputSoalPageProps {
  editQuestionId?: string | null;
  onNavigateBack: () => void;
}

interface BuilderQuestion {
  id: string; // ID internal builder
  questionId: string; // ID asli database
  type: QuestionType;
  text: string;
  options: string[];
  correctAnswers: string[];
  difficulty: QuestionDifficulty;
  score: string; // String agar bisa diset kosong / empty (sesuai spesifikasi: default EMPTY, never 0)
  category: string;
  materi: string;
  packageId: string;
  packageIds?: string[];
  mediaUrl?: string;
  mediaType?: "image" | "audio" | "none";
  maxAudioPlays?: number;
  order?: number;
  stimulus?: string;
}

const getSafeDriveUrl = (url: string, type: "image" | "audio") => {
  if (!url) return "";
  const idMatch = url.match(/[-\w]{25,}/);
  const fileId = idMatch ? idMatch[0] : null;
  if (!fileId) return url;

  if (type === "image")
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
  if (type === "audio")
    return `https://drive.google.com/uc?export=download&id=${fileId}`;
  return url;
};

export default function InputSoalPage({
  editQuestionId,
  onNavigateBack,
}: InputSoalPageProps) {
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [questions, setQuestions] = useState<BuilderQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // State untuk Smart Impor Teks dari Word/Text Raw
  const [showSmartImportModal, setShowSmartImportModal] = useState(false);
  const [smartImportText, setSmartImportText] = useState("");
  const [smartImportTargetPkg, setSmartImportTargetPkg] = useState("");
  const [isCreatingNewPackage, setIsCreatingNewPackage] = useState(false);
  const [newPackageName, setNewPackageName] = useState("");
  const [newPackageCategory, setNewPackageCategory] = useState("Umum");
  const [smartImportCategory, setSmartImportCategory] = useState("Umum");
  const [smartImportMateri, setSmartImportMateri] = useState("Dasar");
  const [smartImportLineMode, setSmartImportLineMode] = useState(false);

  // Default nilai awal untuk baris soal baru
  const createNewRow = (
    pkgId = "",
    lastCategory = "TIK",
    lastMateri = "Dasar",
  ): BuilderQuestion => ({
    id: "B_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    questionId: "Q_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    type: "MCQ",
    text: "",
    options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
    correctAnswers: ["Pilihan A"],
    difficulty: "easy",
    score: "", // Default kosong, tidak boleh 0
    category: lastCategory,
    materi: lastMateri,
    packageId: pkgId,
    mediaType: "none",
    maxAudioPlays: 1,
    order: undefined,
  });

  useEffect(() => {
    const initPage = async () => {
      setLoading(true);
      try {
        const pkgs = await packageService.getPackages();
        setPackages(pkgs);
        const defaultPkgId = pkgs[0]?.packageId || "";

        if (editQuestionId) {
          // Mode Edit Soal Spesifik
          const allQ = await questionService.getQuestions();
          const target = allQ.find((q) => q.questionId === editQuestionId);
          if (target) {
            setQuestions([
              {
                id: "E_1",
                questionId: target.questionId,
                type: target.type,
                text: target.text,
                stimulus: target.stimulus,
                options: target.options || [],
                correctAnswers: target.correctAnswers || [],
                difficulty: target.difficulty,
                score: target.score !== undefined ? String(target.score) : "",
                category: target.category || "TIK",
                materi: target.materi || "Dasar",
                packageId: target.packageId || defaultPkgId,
                packageIds:
                  target.packageIds ||
                  (target.packageId ? [target.packageId] : [defaultPkgId]),
                mediaUrl: target.mediaUrl,
                mediaType: target.mediaType || "none",
                maxAudioPlays: target.maxAudioPlays || 1,
                order: target.order,
              },
            ]);
          } else {
            setQuestions([createNewRow(defaultPkgId)]);
          }
        } else {
          // Mode Buat Soal Baru (Default 1 baris)
          setQuestions([createNewRow(defaultPkgId)]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    initPage();
  }, [editQuestionId]);

  // Tambah baris soal baru secara vertikal di paling bawah (Google Form Style)
  const handleAddNewQuestion = () => {
    const lastQuestion = questions[questions.length - 1];
    const defaultPkgId =
      lastQuestion?.packageId || packages[0]?.packageId || "";
    const defaultCategory = lastQuestion?.category || "TIK";
    const defaultMateri = lastQuestion?.materi || "Dasar";
    setQuestions([
      ...questions,
      createNewRow(defaultPkgId, defaultCategory, defaultMateri),
    ]);
  };

  // Duplikasi soal (Duplicate)
  const handleDuplicateQuestion = (idx: number) => {
    const source = questions[idx];
    const duplicate: BuilderQuestion = {
      ...source,
      id: "B_DUP_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      questionId:
        "Q_DUP_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      options: [...source.options],
      correctAnswers: [...source.correctAnswers],
    };

    const nextQ = [...questions];
    nextQ.splice(idx + 1, 0, duplicate);
    setQuestions(nextQ);
  };

  // Hapus soal dari editor
  const handleDeleteQuestion = (idx: number) => {
    if (questions.length <= 1) {
      alert("Sistem minimal harus menyisakan satu draf soal di lembar editor.");
      return;
    }
    const nextQ = questions.filter((_, i) => i !== idx);
    setQuestions(nextQ);
  };

  // Geser posisi soal ke atas (Reorder)
  const handleMoveUp = (idx: number) => {
    if (idx === 0) return;
    const nextQ = [...questions];
    const temp = nextQ[idx];
    nextQ[idx] = nextQ[idx - 1];
    nextQ[idx - 1] = temp;
    setQuestions(nextQ);
  };

  // Geser posisi soal ke bawah (Reorder)
  const handleMoveDown = (idx: number) => {
    if (idx === questions.length - 1) return;
    const nextQ = [...questions];
    const temp = nextQ[idx];
    nextQ[idx] = nextQ[idx + 1];
    nextQ[idx + 1] = temp;
    setQuestions(nextQ);
  };

  // Mengubah parameter input teks/dropdown biasa
  const handleUpdateField = (
    idx: number,
    field: keyof BuilderQuestion,
    value: any,
  ) => {
    const nextQ = [...questions];
    nextQ[idx] = { ...nextQ[idx], [field]: value };
    setQuestions(nextQ);
  };

  // Fitur Editor Teks: Menyelipkan tag HTML format teks ke dalam textarea (Rich Text Simulator)
  const handleInsertHtmlTag = (idx: number, tag: string) => {
    const nextQ = [...questions];
    const currentText = nextQ[idx].text;
    let inserted = "";

    if (tag === "bold") inserted = "<b>Teks Tebal</b>";
    if (tag === "italic") inserted = "<i>Teks Miring</i>";
    if (tag === "underline") inserted = "<u>Teks Garis Bawah</u>";
    if (tag === "red") inserted = '<span style="color:red">Teks Merah</span>';
    if (tag === "blue") inserted = '<span style="color:blue">Teks Biru</span>';
    if (tag === "table")
      inserted =
        '<table border="1" class="border-collapse border border-gray-300 my-2 w-full text-xs"><thead><tr><th class="border border-gray-300 p-1">Header 1</th><th class="border border-gray-300 p-1">Header 2</th></tr></thead><tbody><tr><td class="border border-gray-300 p-1">Kolom A</td><td class="border border-gray-300 p-1">Kolom B</td></tr></tbody></table>';
    if (tag === "image")
      inserted =
        '<p><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop" alt="Gambar Ilustrasi" class="max-w-md h-auto rounded-lg border my-2" /></p>';

    nextQ[idx].text = currentText + inserted;
    setQuestions(nextQ);
  };

  // Menambah opsi pilihan jawaban secara dinamis (Dynamic Option Count)
  const handleAddOption = (qIdx: number) => {
    const nextQ = [...questions];
    const currentOptions = nextQ[qIdx].options;
    const newOptLabel = `Opsi Baru ${String.fromCharCode(65 + currentOptions.length)}`;
    nextQ[qIdx].options = [...currentOptions, newOptLabel];
    setQuestions(nextQ);
  };

  // Menghapus opsi secara dinamis
  const handleRemoveOption = (qIdx: number, oIdx: number) => {
    const nextQ = [...questions];
    const optLabel = nextQ[qIdx].options[oIdx];
    nextQ[qIdx].options = nextQ[qIdx].options.filter((_, i) => i !== oIdx);
    // Hapus juga dari correctAnswers jika sebelumnya tercentang
    nextQ[qIdx].correctAnswers = nextQ[qIdx].correctAnswers.filter(
      (ans) => ans !== optLabel,
    );
    setQuestions(nextQ);
  };

  const handleUpdateOptionText = (qIdx: number, oIdx: number, val: string) => {
    const nextQ = [...questions];
    const oldLabel = nextQ[qIdx].options[oIdx];
    nextQ[qIdx].options[oIdx] = val;
    // Update label di correctAnswers jika cocok
    nextQ[qIdx].correctAnswers = nextQ[qIdx].correctAnswers.map((ans) =>
      ans === oldLabel ? val : ans,
    );
    setQuestions(nextQ);
  };

  const handleOptionPaste = (
    qIdx: number,
    oIdx: number,
    e: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    const text = e.clipboardData.getData("text");
    if (text.includes("\n")) {
      e.preventDefault();
      // Split by newlines and clean lines
      const rawLines = text.split(/\r?\n/);
      const lines = rawLines
        .map((line) => {
          // Clean leading option markers like: A. option, A) option, A - option, - option
          return line
            .trim()
            .replace(/^([A-Ea-e]\s*[\.\-\)]\s*|\-\s*|\*\s*)/, "")
            .trim();
        })
        .filter((line) => line.length > 0);

      if (lines.length > 0) {
        const nextQ = [...questions];
        const currentOptions = [...nextQ[qIdx].options];

        // Replace options starting from oIdx
        for (let i = 0; i < lines.length; i++) {
          const targetIdx = oIdx + i;
          if (targetIdx < currentOptions.length) {
            currentOptions[targetIdx] = lines[i];
          } else {
            currentOptions.push(lines[i]);
          }
        }

        nextQ[qIdx].options = currentOptions;
        setQuestions(nextQ);
      }
    }
  };

  const handleProcessSmartImport = async () => {
    if (!smartImportText.trim()) {
      alert("Teks impor masih kosong!");
      return;
    }

    let targetPkgId = smartImportTargetPkg || packages[0]?.packageId || "";

    if (isCreatingNewPackage) {
      if (!newPackageName.trim()) {
        alert("Nama paket baru tidak boleh kosong!");
        return;
      }
      targetPkgId = "PKG" + Date.now();
      const newPkg: QuestionPackage = {
        packageId: targetPkgId,
        name: newPackageName.trim(),
        description: "Paket dibuat otomatis via Smart Import",
        category: newPackageCategory.trim() || "Umum",
      };

      try {
        await packageService.createPackage(newPkg);
        setPackages((prev) => [...prev, newPkg]);
      } catch (err) {
        console.error("Gagal membuat paket baru:", err);
        alert("Gagal membuat paket baru. Silakan coba lagi.");
        return;
      }
    }

    // Parse the pasted raw text
    const lines = smartImportText.split(/\r?\n/);
    const parsedQuestions: BuilderQuestion[] = [];

    let currentQuestion: Partial<BuilderQuestion> | null = null;
    let inOptionsState = false;
    let inImplicitOptionsState = false;
    let inWacanaState = false;
    let currentWacana = "";
    let questionIndex = 1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        if (inWacanaState) {
          currentWacana += "\n";
        } else if (currentQuestion) {
          if (
            inImplicitOptionsState ||
            (currentQuestion.options && currentQuestion.options.length > 0)
          ) {
            parsedQuestions.push(
              finalizeParsedQuestion(
                currentQuestion,
                targetPkgId,
                questionIndex++,
              ),
            );
            currentQuestion = null;
            inOptionsState = false;
            inImplicitOptionsState = false;
          } else if (!inOptionsState && currentQuestion.text) {
            currentQuestion.text += "\n";
          }
        }
        continue;
      }

      // Check if line specifies a Wacana/Stimulus: e.g. "Wacana: Read this..."
      const wacanaMatch = trimmed.match(/^(?:WACANA|STIMULUS)\s*:\s*(.*)$/i);
      if (wacanaMatch) {
        if (currentQuestion && currentQuestion.text) {
          parsedQuestions.push(
            finalizeParsedQuestion(
              currentQuestion,
              targetPkgId,
              questionIndex++,
            ),
          );
          currentQuestion = null;
        }
        inWacanaState = true;
        inOptionsState = false;
        inImplicitOptionsState = false;
        currentWacana = wacanaMatch[1].trim();
        continue;
      }

      // Check if line starts with a question number: e.g. "1.", "1)", "10.", "100.", "Soal 1", "01"
      const questionMatch = trimmed.match(/^\s*(?:Soal\s+)?(\d+)[\.\)\-\:]?\s+(.*)$/i);
      if (questionMatch) {
        inWacanaState = false; // We found a question, no longer reading wacana text
        if (currentQuestion && currentQuestion.text) {
          parsedQuestions.push(
            finalizeParsedQuestion(
              currentQuestion,
              targetPkgId,
              questionIndex++,
            ),
          );
        }

        currentQuestion = {
          id:
            "B_PARSE_" +
            Date.now() +
            "_" +
            Math.floor(Math.random() * 10000) +
            "_" +
            i,
          questionId:
            "Q_PARSE_" +
            Date.now() +
            "_" +
            Math.floor(Math.random() * 10000) +
            "_" +
            i,
          type: "MCQ",
          text: questionMatch[2].trim() || "...",
          stimulus: currentWacana.trim() || undefined,
          options: [],
          correctAnswers: [],
          difficulty: "easy",
          score: "",
          category: smartImportCategory,
          materi: smartImportMateri,
          packageId: targetPkgId,
          mediaType: "none",
          maxAudioPlays: 1,
        };
        inOptionsState = false;
        inImplicitOptionsState = false;
        continue;
      }

      // Check if line is an option: e.g. "A. option", "B) option", "*C. option" (where * means correct key)
      const optionMatch = trimmed.match(
        /^\s*([\*]?[A-Ea-e])\s*[\.\-\)]\s*(.*)$/,
      );
      if (optionMatch) {
        if (!currentQuestion) {
          currentQuestion = {
            id:
              "B_PARSE_" +
              Date.now() +
              "_" +
              Math.floor(Math.random() * 10000) +
              "_" +
              i,
            questionId:
              "Q_PARSE_" +
              Date.now() +
              "_" +
              Math.floor(Math.random() * 10000) +
              "_" +
              i,
            type: "MCQ",
            text: "...",
            stimulus: currentWacana.trim() || undefined,
            options: [],
            correctAnswers: [],
            difficulty: "easy",
            score: "",
            category: smartImportCategory,
            materi: smartImportMateri,
            packageId: targetPkgId,
            mediaType: "none",
            maxAudioPlays: 1,
          };
        }
        inWacanaState = false;
        inOptionsState = true;
        inImplicitOptionsState = false;
        let optLabel = optionMatch[1].trim();
        let optText = optionMatch[2].trim();

        const isCorrect = optLabel.startsWith("*");
        if (isCorrect) {
          optLabel = optLabel.replace("*", "");
        }

        currentQuestion.options = currentQuestion.options || [];
        currentQuestion.options.push(optText);

        if (isCorrect) {
          currentQuestion.correctAnswers = currentQuestion.correctAnswers || [];
          currentQuestion.correctAnswers.push(optText);
        }
        continue;
      }

      // Check if line specifies key: e.g. "Kunci: B" or "Answer: C"
      const keyMatch = trimmed.match(
        /^(?:Kunci|Kunci Jawaban|Answer|Key|Jawaban)\s*:\s*([A-Ea-e])\b/i,
      );
      if (keyMatch && currentQuestion && currentQuestion.options) {
        inWacanaState = false;
        const letter = keyMatch[1].toUpperCase();
        const oIdx = letter.charCodeAt(0) - 65; // A=0, B=1, etc.
        if (oIdx >= 0 && oIdx < currentQuestion.options.length) {
          const correctText = currentQuestion.options[oIdx];
          currentQuestion.correctAnswers = [correctText];
        }
        continue;
      }

      // If none of the above match, append to either Wacana, Options, or Question Text
      if (inWacanaState) {
        if (currentWacana.endsWith("\n")) {
          currentWacana += trimmed;
        } else {
          currentWacana += (currentWacana ? "\n" : "") + trimmed;
        }
      } else if (!currentQuestion) {
        currentQuestion = {
          id:
            "B_PARSE_" +
            Date.now() +
            "_" +
            Math.floor(Math.random() * 10000) +
            "_" +
            i,
          questionId:
            "Q_PARSE_" +
            Date.now() +
            "_" +
            Math.floor(Math.random() * 10000) +
            "_" +
            i,
          type: "MCQ",
          text: trimmed,
          stimulus: currentWacana.trim() || undefined,
          options: [],
          correctAnswers: [],
          difficulty: "easy",
          score: "",
          category: smartImportCategory,
          materi: smartImportMateri,
          packageId: targetPkgId,
          mediaType: "none",
          maxAudioPlays: 1,
        };
        inOptionsState = false;
        inImplicitOptionsState = false;
      } else {
        if (inOptionsState) {
          if (currentQuestion.options && currentQuestion.options.length > 0) {
            const lastIdx = currentQuestion.options.length - 1;
            currentQuestion.options[lastIdx] += "\n" + trimmed;
          }
        } else {
          const optLen = currentQuestion.options
            ? currentQuestion.options.length
            : 0;
          if (
            smartImportLineMode ||
            inImplicitOptionsState ||
            optLen > 0 ||
            currentQuestion.text?.trim().endsWith("?")
          ) {
            inImplicitOptionsState = true;
            if (optLen < 5) {
              currentQuestion.options = currentQuestion.options || [];
              currentQuestion.options.push(trimmed);
            } else {
              // Too many options, assume it's a new implicit question
              parsedQuestions.push(
                finalizeParsedQuestion(
                  currentQuestion,
                  targetPkgId,
                  questionIndex++,
                ),
              );
              currentQuestion = {
                id:
                  "B_PARSE_" +
                  Date.now() +
                  "_" +
                  Math.floor(Math.random() * 10000) +
                  "_" +
                  i,
                questionId:
                  "Q_PARSE_" +
                  Date.now() +
                  "_" +
                  Math.floor(Math.random() * 10000) +
                  "_" +
                  i,
                type: "MCQ",
                text: trimmed,
                stimulus: currentWacana.trim() || undefined,
                options: [],
                correctAnswers: [],
                difficulty: "easy",
                score: "",
                category: smartImportCategory,
                materi: smartImportMateri,
                packageId: targetPkgId,
                mediaType: "none",
                maxAudioPlays: 1,
              };
              inImplicitOptionsState = false;
            }
          } else {
            if (currentQuestion.text) {
              if (currentQuestion.text.endsWith("\n")) {
                currentQuestion.text += trimmed;
              } else {
                currentQuestion.text += "\n" + trimmed;
              }
            } else {
              currentQuestion.text = trimmed;
            }
          }
        }
      }
    }

    if (currentQuestion && currentQuestion.text) {
      parsedQuestions.push(
        finalizeParsedQuestion(currentQuestion, targetPkgId, questionIndex++),
      );
    }

    if (parsedQuestions.length === 0) {
      alert(
        "Sistem tidak menemukan format pertanyaan yang valid (misalnya nomor 1. atau pilihan A.). Pastikan teks memiliki nomor pertanyaan.",
      );
      return;
    }

    // Append parsed questions to existing state
    setQuestions((prev) => {
      // If the only question is empty, replace it. Otherwise append.
      if (prev.length === 1 && !prev[0].text.trim()) {
        return parsedQuestions;
      }
      return [...prev, ...parsedQuestions];
    });

    setShowSmartImportModal(false);
    setSmartImportText("");
    setNewPackageName("");
    setIsCreatingNewPackage(false);
    alert(
      `Berhasil mengimpor ${parsedQuestions.length} butir soal secara instan! Silakan periksa daftar soal di bawah.`,
    );
  };

  const finalizeParsedQuestion = (
    q: Partial<BuilderQuestion>,
    targetPkgId: string,
    orderIdx: number,
  ): BuilderQuestion => {
    const options =
      q.options && q.options.length > 0
        ? q.options
        : ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"];
    const correctAnswers =
      q.correctAnswers && q.correctAnswers.length > 0
        ? q.correctAnswers
        : [options[0]];

    let formattedText = q.text || "";
    formattedText = formattedText
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean)
      .join("<br/>");

    return {
      id: q.id || "B_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      questionId:
        q.questionId ||
        "Q_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      type: "MCQ",
      text: formattedText,
      options: options,
      correctAnswers: correctAnswers,
      difficulty: q.difficulty || "easy",
      score: "",
      category: "TIK",
      materi: "Materi Impor",
      packageId: targetPkgId,
      mediaType: "none",
      maxAudioPlays: 1,
      order: orderIdx,
    };
  };

  // Mengunggah file ke backend proxy
  const handleFileUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const q = questions[idx];

    // Naming: {packageId}_{questionId}_{originalName}
    const fileName = `${q.packageId || "UNKN"}_${q.questionId}_${file.name}`;
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();

    if (!appsScriptUrl) {
      alert("Gagal: URL Apps Script belum diatur di Pengaturan.");
      return;
    }

    // Tampilkan loading state jika perlu (bisa ditambahkan state isUploading)
    alert("Mengunggah file ke Google Drive, harap tunggu sebentar...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folderType", q.mediaType === "audio" ? "audio" : "image");
    formData.append("fileName", fileName);
    formData.append("appsScriptUrl", appsScriptUrl);

    const token =
      localStorage.getItem("cbt_auth_token") || localStorage.getItem("token");

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token || ""}`,
        },
      });
      const text = await response.text();
      console.log("UPLOAD RESPONSE:", text);

      try {
        const data = JSON.parse(text);
        if (data.success) {
          handleUpdateField(idx, "mediaUrl", data.url);
          alert("Berhasil mengunggah file!");
        } else {
          alert("Gagal mengunggah file: " + data.message);
        }
      } catch (err) {
        console.error("Server tidak mengembalikan JSON:", text);
        alert("Server error: Respons tidak valid.");
      }
    } catch (err) {
      alert("Gagal mengunggah file.");
      console.error(err);
    }
  };

  // Toggle kunci jawaban centang (Mendukung MCQ & MA)
  const handleToggleCorrectAnswer = (qIdx: number, optLabel: string) => {
    const nextQ = [...questions];
    const qType = nextQ[qIdx].type;

    if (qType === "MCQ" || qType === "TF") {
      // Pilihan tunggal: ganti seluruhnya
      nextQ[qIdx].correctAnswers = [optLabel];
    } else {
      // Pilihan ganda (MA): toggle item
      const isChecked = nextQ[qIdx].correctAnswers.includes(optLabel);
      if (isChecked) {
        nextQ[qIdx].correctAnswers = nextQ[qIdx].correctAnswers.filter(
          (ans) => ans !== optLabel,
        );
      } else {
        nextQ[qIdx].correctAnswers = [...nextQ[qIdx].correctAnswers, optLabel];
      }
    }
    setQuestions(nextQ);
  };

  // Menyimpan seluruh draf secara massal ke database
  const handleSaveAll = async () => {
    if (isSaving) return;
    setErrorMessage("");
    setIsSaved(false);

    // Validasi dasar
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        setErrorMessage(
          `Gagal menyimpan: Konten teks soal nomor #${i + 1} masih kosong.`,
        );
        return;
      }
      if (
        (q.type === "MCQ" || q.type === "TF" || q.type === "MA") &&
        q.correctAnswers.length === 0
      ) {
        setErrorMessage(
          `Gagal menyimpan: Soal nomor #${i + 1} belum memiliki kunci jawaban terpilih.`,
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      // Normalisasi format score (string -> float/number)
      const payload: Question[] = questions.map((q) => ({
        questionId: q.questionId,
        type: q.type,
        text: q.text,
        stimulus: (q as any).stimulus,
        options: q.options,
        correctAnswers: q.correctAnswers,
        difficulty: q.difficulty,
        score: q.score !== "" ? parseFloat(q.score as any) : undefined,
        category: q.category,
        materi: q.materi,
        packageId: q.packageId,
        packageIds: (q as any).packageIds,
        mediaUrl: q.mediaUrl,
        mediaType: q.mediaType,
        maxAudioPlays: q.maxAudioPlays,
        order: q.order,
      }));

      await questionService.bulkSave(payload);
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        setIsSaving(false);
        onNavigateBack(); // kembali ke Bank Soal
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan draf soal.");
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500 text-sm">
        Sedang menyiapkan editor lembar soal...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* NAVIGATION BAR */}
      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={onNavigateBack}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-800 transition"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">
              {editQuestionId
                ? "Ubah Butir Soal"
                : "Form Pembuat Soal (Google Forms Style)"}
            </h1>
            <p className="text-xs text-gray-500">
              Susun soal secara vertikal, tambah, duplikat, dan atur opsi kunci
              jawaban dinamis.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {!editQuestionId && (
            <button
              type="button"
              onClick={() => {
                setSmartImportTargetPkg(packages[0]?.packageId || "");
                setShowSmartImportModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3.5 py-2 rounded-lg shadow-xs transition"
            >
              <Sparkles size={14} />⚡ Smart Impor Teks (Word)
            </button>
          )}
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className={`flex items-center gap-1.5 text-xs font-semibold text-white px-4 py-2 rounded-lg shadow-xs transition ${isSaving ? "bg-amber-400 cursor-not-allowed" : "bg-amber-500 hover:bg-amber-600 animate-pulse-slow"}`}
          >
            <Save size={14} />
            {isSaving ? "Menyimpan..." : "Simpan & Terapkan"}
          </button>
        </div>
      </div>

      {isSaved && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-3 rounded-xl flex items-center gap-2 shadow-xs">
          <Check size={18} className="text-green-600" />
          <span>
            Berhasil! Seluruh draf butir soal berhasil diunggah ke repositori
            Bank Soal.
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-4 py-3 rounded-xl">
          {errorMessage}
        </div>
      )}

      {/* DAFTAR VERTIKAL CARD SOAL (Google Form Style) */}
      <div className="space-y-6">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="bg-white border-2 border-gray-200 hover:border-amber-300 rounded-2xl shadow-xs overflow-hidden transition duration-200 relative"
          >
            {/* PANEL REORDER & ACTIONS ATAS */}
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-2.5 flex justify-between items-center text-xs">
              <span className="font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                SOAL NOMOR #{idx + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleMoveUp(idx)}
                  disabled={idx === 0}
                  className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded disabled:opacity-30"
                  title="Geser ke Atas"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  onClick={() => handleMoveDown(idx)}
                  disabled={idx === questions.length - 1}
                  className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded disabled:opacity-30"
                  title="Geser ke Bawah"
                >
                  <ArrowDown size={14} />
                </button>
                <span className="h-4 w-px bg-gray-200 mx-1"></span>
                <button
                  onClick={() => handleDuplicateQuestion(idx)}
                  className="p-1 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded"
                  title="Duplikat Soal"
                >
                  <Copy size={14} />
                </button>
                <button
                  onClick={() => handleDeleteQuestion(idx)}
                  className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                  title="Hapus Soal"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* BODY KARTU SOAL */}
            <div className="p-6 space-y-5">
              {/* TIPE SOAL, PAKET, KATEGORI, MATERI, KESULITAN, SKOR */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Tipe Soal
                  </label>
                  <select
                    value={q.type}
                    onChange={(e) =>
                      handleUpdateField(idx, "type", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
                  >
                    <option value="MCQ">Pilihan Ganda</option>
                    <option value="MA">Jawaban Ganda</option>
                    <option value="SA">Isian Singkat</option>
                    <option value="TF">Benar / Salah</option>
                    <option value="PAIR">Menjodohkan</option>
                    <option value="ORDER">Mengurutkan</option>
                    <option value="ESSAY">Esai / Essay</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Paket Soal
                  </label>
                  <select
                    value={q.packageId}
                    onChange={(e) =>
                      handleUpdateField(idx, "packageId", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
                  >
                    {packages.map((p) => (
                      <option key={p.packageId} value={p.packageId}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={q.category}
                    onChange={(e) =>
                      handleUpdateField(idx, "category", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white"
                    placeholder="Contoh: TIK"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Materi
                  </label>
                  <input
                    type="text"
                    value={q.materi}
                    onChange={(e) =>
                      handleUpdateField(idx, "materi", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white"
                    placeholder="Contoh: Hardware"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Kesulitan
                  </label>
                  <select
                    value={q.difficulty}
                    onChange={(e) =>
                      handleUpdateField(idx, "difficulty", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
                  >
                    <option value="easy">Easy (Mudah)</option>
                    <option value="mid">Mid (Sedang)</option>
                    <option value="hard">Hard (Sulit)</option>
                    <option value="unspecified">Unspecified</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Skor / Bobot
                  </label>
                  <input
                    type="number"
                    value={q.score}
                    onChange={(e) =>
                      handleUpdateField(idx, "score", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white placeholder-gray-400 font-bold text-amber-600"
                    placeholder="Kosong" // default kosong, never 0
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-600 mb-1">
                    Urutan Soal
                  </label>
                  <input
                    type="number"
                    value={q.order || ""}
                    onChange={(e) =>
                      handleUpdateField(
                        idx,
                        "order",
                        e.target.value ? parseInt(e.target.value) : undefined,
                      )
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white"
                    placeholder="Auto"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Media (Opsional)
                  </label>
                  <select
                    value={q.mediaType || "none"}
                    onChange={(e) =>
                      handleUpdateField(idx, "mediaType", e.target.value as any)
                    }
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
                  >
                    <option value="none">Tanpa Media</option>
                    <option value="image">Gambar</option>
                    <option value="audio">Audio (Listening)</option>
                  </select>
                </div>

                {q.mediaType !== "none" && (
                  <div className="col-span-4">
                    <label className="block font-semibold text-gray-600 mb-1">
                      URL Media atau Upload File
                    </label>
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={q.mediaUrl || ""}
                          onChange={(e) =>
                            handleUpdateField(idx, "mediaUrl", e.target.value)
                          }
                          className="flex-grow border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white"
                          placeholder="Masukkan URL atau Upload File di samping"
                        />
                        <input
                          type="file"
                          onChange={(e) => handleFileUpload(idx, e)}
                          className="block w-40 text-xs text-gray-500 file:mr-4 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          accept={
                            q.mediaType === "image" ? "image/*" : "audio/*"
                          }
                        />
                      </div>
                      {q.mediaUrl && (
                        <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <p className="text-xs font-semibold text-gray-500 mb-2">
                            Preview Media:
                          </p>
                          {q.mediaType === "image" ? (
                            <div className="flex flex-col gap-4">
                              {q.mediaUrl.split(",").map((url, i) => (
                                <img
                                  key={i}
                                  src={getSafeDriveUrl(url.trim(), "image")}
                                  referrerPolicy="no-referrer"
                                  alt={`Preview Soal ${i + 1}`}
                                  className="max-h-48 rounded object-contain border border-gray-300 shadow-sm bg-white"
                                />
                              ))}
                            </div>
                          ) : q.mediaType === "audio" ? (
                            <div className="flex flex-col gap-4">
                              {q.mediaUrl.split(",").map((url, i) => (
                                <audio
                                  key={i}
                                  controls
                                  controlsList="nodownload"
                                  src={getSafeDriveUrl(url.trim(), "audio")}
                                  className="w-full h-10"
                                ></audio>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {q.mediaType === "audio" && (
                  <div className="col-span-2">
                    <label className="block font-semibold text-gray-600 mb-1">
                      Batas Putar Audio
                    </label>
                    <input
                      type="number"
                      value={q.maxAudioPlays || 1}
                      onChange={(e) =>
                        handleUpdateField(
                          idx,
                          "maxAudioPlays",
                          parseInt(e.target.value) || 1,
                        )
                      }
                      className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-bold text-amber-600"
                      min="1"
                    />
                  </div>
                )}
              </div>

              {/* WACANA / STIMULUS SOAL */}
              <div className="space-y-1.5 mt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700">
                    Teks Wacana / Stimulus (Opsional)
                  </label>
                  <span className="text-[10px] text-gray-400">
                    Gunakan jika soal ini membutuhkan teks bacaan panjang.
                  </span>
                </div>
                <RichTextEditor
                  value={q.stimulus || ""}
                  onChange={(val) => handleUpdateField(idx, "stimulus", val)}
                  label=""
                  placeholder="Masukkan wacana atau reading passage di sini..."
                />
              </div>

              {/* EDITOR SOAL (RICH TEXT SIMULATOR) */}
              <div className="space-y-1.5 mt-4">
                <RichTextEditor
                  value={q.text}
                  onChange={(val) => handleUpdateField(idx, "text", val)}
                  label="Konten Pertanyaan Soal"
                  placeholder="Masukkan pertanyaan soal di sini..."
                />
              </div>

              {/* AREA INPUT OPSI JAWABAN (Disesuaikan berdasarkan Tipe Soal) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-700 flex items-center justify-between">
                  <span>// Konfigurasi Kunci & Opsi Jawaban</span>

                  {/* Tombol tambah opsi khusus pilihan ganda */}
                  {(q.type === "MCQ" || q.type === "MA") && (
                    <button
                      type="button"
                      onClick={() => handleAddOption(idx)}
                      className="text-[10px] font-bold text-amber-600 hover:text-amber-700"
                    >
                      + Tambah Baris Opsi Pilihan
                    </button>
                  )}
                </h4>

                {/* 1. Tipe MCQ / MA */}
                {(q.type === "MCQ" || q.type === "MA") && (
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = q.correctAnswers.includes(opt);
                      return (
                        <div key={oIdx} className="flex items-center gap-2.5">
                          <input
                            type={q.type === "MCQ" ? "radio" : "checkbox"}
                            name={`correct_${q.id}`}
                            checked={isCorrect}
                            onChange={() => handleToggleCorrectAnswer(idx, opt)}
                            className="w-4 h-4 text-amber-500 focus:ring-amber-500 cursor-pointer"
                            title="Tandai sebagai kunci jawaban benar"
                          />
                          <span className="font-bold text-xs text-gray-400 w-4">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              handleUpdateOptionText(idx, oIdx, e.target.value)
                            }
                            onPaste={(e) => handleOptionPaste(idx, oIdx, e)}
                            className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-amber-500"
                            placeholder="Ketik opsi atau paste list opsi (A, B, C, D...) langsung di sini..."
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx, oIdx)}
                            className="text-gray-400 hover:text-red-500 transition"
                            title="Hapus baris opsi"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. Tipe True / False (TF) */}
                {q.type === "TF" && (
                  <div className="flex gap-4">
                    {["Benar", "Salah"].map((val) => {
                      const isCorrect = q.correctAnswers[0] === val;
                      return (
                        <label
                          key={val}
                          className={`flex-1 flex items-center justify-center p-3 rounded-lg border cursor-pointer transition ${isCorrect ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-gray-50 border-gray-200 text-gray-600"}`}
                        >
                          <input
                            type="radio"
                            name={`correct_${q.id}`}
                            checked={isCorrect}
                            onChange={() => handleToggleCorrectAnswer(idx, val)}
                            className="hidden"
                          />
                          <span>{val}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* 3. Tipe Isian Singkat (SA) */}
                {q.type === "SA" && (
                  <div className="space-y-1.5 text-xs">
                    <p className="text-[10px] text-gray-400">
                      Masukkan kunci jawaban isian singkat (pisahkan alternatif
                      jawaban benar menggunakan koma jika ada):
                    </p>
                    <input
                      type="text"
                      value={q.correctAnswers.join(", ")}
                      onChange={(e) =>
                        handleUpdateField(
                          idx,
                          "correctAnswers",
                          e.target.value.split(",").map((s) => s.trim()),
                        )
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-amber-500 font-mono font-bold text-emerald-600"
                      placeholder="Contoh: Random Access Memory, RAM"
                    />
                  </div>
                )}

                {/* 4. Tipe Menjodohkan (PAIR) */}
                {q.type === "PAIR" && (
                  <div className="space-y-1.5 text-xs">
                    <p className="text-[10px] text-gray-400">
                      Tuliskan pasangan pencocokan yang tepat dengan format:{" "}
                      <strong className="font-mono text-amber-600">
                        A == B
                      </strong>{" "}
                      (satu pasangan per baris):
                    </p>
                    <textarea
                      value={q.correctAnswers.join("\n")}
                      onChange={(e) =>
                        handleUpdateField(
                          idx,
                          "correctAnswers",
                          e.target.value.split("\n").filter(Boolean),
                        )
                      }
                      className="w-full h-20 border border-gray-300 rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-amber-500"
                      placeholder="Microsoft Word == Pengolah Kata&#10;Microsoft Excel == Pengolah Angka"
                    />
                  </div>
                )}

                {/* 5. Tipe Urutan (ORDER) */}
                {q.type === "ORDER" && (
                  <div className="space-y-1.5 text-xs">
                    <p className="text-[10px] text-gray-400">
                      Masukkan langkah urutan yang benar dari atas ke bawah
                      (satu baris per langkah):
                    </p>
                    <textarea
                      value={q.correctAnswers.join("\n")}
                      onChange={(e) => {
                        const steps = e.target.value
                          .split("\n")
                          .filter(Boolean);
                        // options juga harus sinkron berisi langkah acak
                        handleUpdateField(idx, "correctAnswers", steps);
                        handleUpdateField(
                          idx,
                          "options",
                          [...steps].sort(() => Math.random() - 0.5),
                        );
                      }}
                      className="w-full h-24 border border-gray-300 rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-amber-500"
                      placeholder="Langkah 1: Hubungkan kabel daya&#10;Langkah 2: Tekan tombol power PC&#10;Langkah 3: Tunggu booting sistem selesai"
                    />
                  </div>
                )}

                {/* 6. Tipe Esai (ESSAY) */}
                {q.type === "ESSAY" && (
                  <div className="space-y-1.5 text-xs">
                    <p className="text-[10px] text-gray-400">
                      Koreksi Esai menggunakan bobot kata kunci otomatis.
                      Masukkan kata kunci beserta bobot skor poinnya dengan
                      format:{" "}
                      <strong className="font-mono text-amber-600">
                        kata_kunci:bobot
                      </strong>{" "}
                      (satu kata kunci per baris):
                    </p>
                    <textarea
                      value={q.correctAnswers.join("\n")}
                      onChange={(e) =>
                        handleUpdateField(
                          idx,
                          "correctAnswers",
                          e.target.value.split("\n").filter(Boolean),
                        )
                      }
                      className="w-full h-20 border border-gray-300 rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-amber-500"
                      placeholder="fungsi:3&#10;mengelola:2&#10;windows:2.5&#10;linux:2.5"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER BUTTONS */}
      {!editQuestionId && (
        <div className="flex justify-between items-center bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-xs">
          <button
            type="button"
            onClick={handleAddNewQuestion}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition"
          >
            <Plus size={15} />
            Tambah Butir Soal Baru (Stack Vertikal)
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className={`flex items-center gap-1.5 text-xs font-semibold text-white px-5 py-2.5 rounded-xl transition shadow-xs ${isSaving ? "bg-amber-400 cursor-not-allowed" : "bg-amber-500 hover:bg-amber-600 animate-pulse-slow"}`}
          >
            <Save size={15} />
            {isSaving
              ? "Menyimpan..."
              : `Simpan Seluruh Draf Soal (${questions.length})`}
          </button>
        </div>
      )}

      {/* MODAL SMART IMPOR TEKS */}
      {showSmartImportModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col animate-scale-up">
            {/* Header */}
            <div className="bg-amber-500 text-white px-6 py-4 flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Sparkles size={18} />
                <h3 className="font-black tracking-tight text-sm uppercase">
                  ⚡ Smart Impor Teks Soal (Zero Tag Mode)
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowSmartImportModal(false);
                  setIsCreatingNewPackage(false);
                  setNewPackageName("");
                }}
                className="text-white/80 hover:text-white font-bold text-xs bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded transition"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 text-xs text-gray-700">
              <div className="bg-blue-50 border border-blue-100 p-3.5 rounded-xl space-y-2.5 leading-relaxed text-blue-900">
                <h4 className="font-bold flex items-center gap-1">
                  💡 Cara Penggunaan Sangat Mudah:
                </h4>
                <p>
                  Salin/Copy langsung seluruh soal pilihan ganda Anda dari file
                  Microsoft Word atau Notepad, kemudian tempel/paste di kotak
                  teks di bawah. Sistem akan secara otomatis memisahkan teks
                  menjadi kumpulan soal dan pilihan ganda.
                </p>
                <div className="bg-white/80 border border-blue-200 p-2.5 rounded-lg font-mono text-[10px] space-y-1 text-gray-800">
                  <p className="text-amber-700 font-bold">
                    Wacana: Bacalah teks berikut untuk menjawab soal 1-2!
                  </p>
                  <p className="text-amber-700 font-bold mb-2">
                    Pada suatu hari...
                  </p>
                  <p>1. From the dialogue below, John is ---</p>
                  <p>Dave: So, what do you think of my singing?</p>
                  <p>John: It’s really good.</p>
                  <p>A. asking for help</p>
                  <p>B. giving an opinion</p>
                  <p>
                    Kunci: B{" "}
                    <span className="text-gray-400 font-sans italic">
                      (Opsional, untuk mendeteksi kunci otomatis)
                    </span>
                  </p>
                </div>
              </div>

              {/* Target Package selection */}
              <div className="mb-4">
                <label className="block font-bold text-gray-700 mb-2">
                  Target Paket Soal:
                </label>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="packageMode"
                      checked={!isCreatingNewPackage}
                      onChange={() => setIsCreatingNewPackage(false)}
                      className="text-amber-500 focus:ring-amber-500 border-gray-300"
                    />
                    Pilih Paket yang Ada
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="packageMode"
                      checked={isCreatingNewPackage}
                      onChange={() => setIsCreatingNewPackage(true)}
                      className="text-amber-500 focus:ring-amber-500 border-gray-300"
                    />
                    Buat Paket Baru
                  </label>
                </div>

                {!isCreatingNewPackage ? (
                  <select
                    value={smartImportTargetPkg}
                    onChange={(e) => setSmartImportTargetPkg(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white font-semibold"
                  >
                    <option value="" disabled>
                      -- Pilih Paket Soal --
                    </option>
                    {packages.map((p) => (
                      <option key={p.packageId} value={p.packageId}>
                        {p.name} ({p.packageId})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 animate-fade-in grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block font-bold text-gray-600 mb-1 text-[10px] uppercase">
                        Nama Paket Baru:
                      </label>
                      <input
                        type="text"
                        value={newPackageName}
                        onChange={(e) => setNewPackageName(e.target.value)}
                        placeholder="Contoh: Tryout Bahasa Inggris Kelas X"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-bold text-gray-600 mb-1 text-[10px] uppercase">
                        Kategori Paket:
                      </label>
                      <input
                        type="text"
                        value={newPackageCategory}
                        onChange={(e) => setNewPackageCategory(e.target.value)}
                        placeholder="Contoh: Ujian Akhir Semester"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1.5">
                    Kategori Tambahan Soal:
                  </label>
                  <input
                    type="text"
                    value={smartImportCategory}
                    onChange={(e) => setSmartImportCategory(e.target.value)}
                    placeholder="Contoh: Bahasa Inggris"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1.5">
                    Materi Pokok Soal:
                  </label>
                  <input
                    type="text"
                    value={smartImportMateri}
                    onChange={(e) => setSmartImportMateri(e.target.value)}
                    placeholder="Contoh: Tenses"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700">
                  <input
                    type="checkbox"
                    checked={smartImportLineMode}
                    onChange={(e) => setSmartImportLineMode(e.target.checked)}
                    className="w-4 h-4 text-amber-500 rounded border-gray-300 focus:ring-amber-500"
                  />
                  Gunakan Mode Deteksi Baris-per-Baris (Tanpa Nomor/Abjad)
                </label>
                <p className="text-[10px] text-gray-500 mt-1 pl-6">
                  Aktifkan jika format Anda seperti: Baris 1 Soal, Baris 2 Opsi
                  A, Baris 3 Opsi B, dst. Pastikan dipisahkan oleh baris kosong
                  (Enter) per soalnya.
                </p>
              </div>

              {/* Textarea */}
              <div>
                <label className="block font-bold text-gray-700 mb-1.5">
                  Tempel / Paste Teks Soal Di Sini:
                </label>
                <textarea
                  value={smartImportText}
                  onChange={(e) => setSmartImportText(e.target.value)}
                  className="w-full h-80 border-2 border-dashed border-gray-300 rounded-2xl p-4 font-mono text-xs focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition resize-y"
                  placeholder="Tempel soal-soal Anda di sini...&#10;&#10;Contoh:&#10;WACANA: Bacalah teks berikut&#10;Ini adalah teks wacana yang panjang...&#10;&#10;1. Ibu kota Indonesia adalah...&#10;A. Bandung&#10;B. Jakarta&#10;C. Surabaya&#10;D. Medan&#10;Kunci: B"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-2.5 sticky bottom-0">
              <button
                type="button"
                onClick={() => {
                  setShowSmartImportModal(false);
                  setIsCreatingNewPackage(false);
                  setNewPackageName("");
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-semibold transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleProcessSmartImport}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-xs transition"
              >
                Proses & Muat ke Form (
                {
                  smartImportText
                    .split(/\r?\n/)
                    .filter((line) => /^\s*(?:Soal\s+)?\d+[\.\)\-\:]?\s+/i.test(line)).length
                }{" "}
                Soal Terdeteksi)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
