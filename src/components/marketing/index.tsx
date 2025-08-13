"use client"

import type React from "react"
import { useState, useRef } from "react"
import styles from "./index.module.css"

interface FileItem {
  id: string
  name: string
  type: "file" | "folder"
  size?: number
  createdAt: Date
  parentId?: string | null
  file?: File
  url?: string
}

export default function MarketingFilesArea() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [newFolderName, setNewFolderName] = useState("")
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentFiles = files.filter((file) => file.parentId === currentFolderId)
  const currentFolder = currentFolderId ? files.find((f) => f.id === currentFolderId) : null

  const createFolder = () => {
    if (!newFolderName.trim()) return

    const newFolder: FileItem = {
      id: Date.now().toString(),
      name: newFolderName,
      type: "folder",
      createdAt: new Date(),
      parentId: currentFolderId,
    }

    setFiles((prev) => [...prev, newFolder])
    setNewFolderName("")
    setIsCreateFolderOpen(false)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files
    if (!uploadedFiles) return

    const newFiles: FileItem[] = Array.from(uploadedFiles).map((file) => ({
      id: Date.now().toString() + Math.random(),
      name: file.name,
      type: "file",
      size: file.size,
      createdAt: new Date(),
      parentId: currentFolderId,
      file: file,
      url: URL.createObjectURL(file),
    }))

    setFiles((prev) => [...prev, ...newFiles])
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const openFolder = (folderId: string) => {
    setCurrentFolderId(folderId)
  }

  const goBack = () => {
    if (currentFolder?.parentId) {
      setCurrentFolderId(currentFolder.parentId)
    } else {
      setCurrentFolderId(null)
    }
  }

  const openPreview = (file: FileItem) => {
    setPreviewFile(file)
    setIsPreviewOpen(true)
  }

  const downloadFile = (file: FileItem) => {
    if (file.url && file.file) {
      const link = document.createElement("a")
      link.href = file.url
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const canPreview = (fileName: string) => {
    const extension = fileName.toLowerCase().split(".").pop()
    return ["jpg", "jpeg", "png", "gif", "webp", "pdf", "txt"].includes(extension || "")
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className={styles.container}>
      <div className={styles.mainCard}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.breadcrumb}>
              {currentFolder && (
                <button className={styles.backButton} onClick={goBack}>
                  ← Voltar
                </button>
              )}
              <h1 className={styles.title}>{currentFolder ? currentFolder.name : "Arquivos de Marketing"}</h1>
            </div>

            <div className={styles.actions}>
              <button className={styles.actionButton} onClick={() => setIsCreateFolderOpen(true)}>
                + Nova Pasta
              </button>

              <button className={styles.uploadButton} onClick={() => fileInputRef.current?.click()}>
                ↑ Anexar Arquivos
              </button>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileUpload}
                className={styles.hiddenInput}
                accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
              />
            </div>
          </div>
        </header>

        <main className={styles.content}>
          {currentFiles.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>📁</div>
              <h3 className={styles.emptyTitle}>Nenhum arquivo encontrado</h3>
              <p className={styles.emptyDescription}>Comece criando uma pasta ou anexando arquivos</p>
            </div>
          ) : (
            <div className={styles.fileGrid}>
              {currentFiles.map((file) => (
                <div
                  key={file.id}
                  className={`${styles.fileItem} ${file.type === "folder" ? styles.folderItem : ""}`}
                  onClick={() => (file.type === "folder" ? openFolder(file.id) : openPreview(file))}
                >
                  <div className={styles.fileIcon}>{file.type === "folder" ? "📁" : "📄"}</div>

                  <div className={styles.fileInfo}>
                    <h4 className={styles.fileName}>{file.name}</h4>
                    <div className={styles.fileDetails}>
                      <span className={styles.fileDate}>{file.createdAt.toLocaleDateString("pt-BR")}</span>
                      {file.size && <span className={styles.fileSize}>{formatFileSize(file.size)}</span>}
                    </div>
                  </div>

                  {file.type === "file" && (
                    <button
                      className={styles.downloadButton}
                      onClick={(e) => {
                        e.stopPropagation()
                        downloadFile(file)
                      }}
                      title="Baixar arquivo"
                    >
                      ⬇
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {isCreateFolderOpen && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Criar Nova Pasta</h2>
              <button className={styles.closeButton} onClick={() => setIsCreateFolderOpen(false)}>
                ×
              </button>
            </div>
            <div className={styles.modalBody}>
              <input
                type="text"
                placeholder="Nome da pasta"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && createFolder()}
                className={styles.folderInput}
                autoFocus
              />
              <div className={styles.modalActions}>
                <button className={styles.cancelButton} onClick={() => setIsCreateFolderOpen(false)}>
                  Cancelar
                </button>
                <button className={styles.createButton} onClick={createFolder} disabled={!newFolderName.trim()}>
                  Criar Pasta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isPreviewOpen && previewFile && (
        <div className={styles.previewModal}>
          <div className={styles.previewContent}>
            <div className={styles.previewHeader}>
              <h2 className={styles.previewTitle}>{previewFile.name}</h2>
              <div className={styles.previewActions}>
                <button
                  className={styles.downloadButtonLarge}
                  onClick={() => downloadFile(previewFile)}
                  title="Baixar arquivo"
                >
                  ⬇ Baixar
                </button>
                <button className={styles.closeButton} onClick={() => setIsPreviewOpen(false)}>
                  ×
                </button>
              </div>
            </div>
            <div className={styles.previewBody}>
              {previewFile.url && canPreview(previewFile.name) ? (
                <>
                  {previewFile.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/) && (
                    <img
                      src={previewFile.url || "/placeholder.svg"}
                      alt={previewFile.name}
                      className={styles.previewImage}
                    />
                  )}
                  {previewFile.name.toLowerCase().endsWith(".pdf") && (
                    <iframe src={previewFile.url} className={styles.previewPdf} title={previewFile.name} />
                  )}
                  {previewFile.name.toLowerCase().endsWith(".txt") && (
                    <div className={styles.previewText}>
                      <p>Arquivo de texto: {previewFile.name}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className={styles.noPreview}>
                  <div className={styles.noPreviewIcon}>📄</div>
                  <p>Preview não disponível para este tipo de arquivo</p>
                  <p className={styles.fileInfo}>
                    {previewFile.size && formatFileSize(previewFile.size)} •{" "}
                    {previewFile.createdAt.toLocaleDateString("pt-BR")}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
