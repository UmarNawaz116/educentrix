export type DemoStoredFile = {
  id: string
  submissionId: string | null
  assessmentId: string
  studentId: string | null
  name: string
  type: string
  size: number
  lastModified: number
  createdAt: string
}

type StoredRecord = DemoStoredFile & { content: Blob }
const databaseName = "educentrix-demo-files"
const storeName = "files"
const memory = new Map<string, StoredRecord>()

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null)
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore(storeName, { keyPath: "id" })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(
        request.error ?? new Error("Demo file storage could not be opened."),
      )
  })
}

function metadata(record: StoredRecord): DemoStoredFile {
  return { id: record.id, submissionId: record.submissionId, assessmentId: record.assessmentId, studentId: record.studentId, name: record.name, type: record.type, size: record.size, lastModified: record.lastModified, createdAt: record.createdAt }
}

export async function putDemoFile(
  file: File,
  input: Pick<DemoStoredFile, "assessmentId" | "submissionId" | "studentId"> & {
    id?: string
  },
): Promise<DemoStoredFile> {
  const record: StoredRecord = {
    id: input.id ?? `file-${crypto.randomUUID()}`,
    submissionId: input.submissionId,
    assessmentId: input.assessmentId,
    studentId: input.studentId,
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    lastModified: file.lastModified,
    createdAt: new Date().toISOString(),
    content: file,
  }
  const database = await openDatabase()
  if (!database) {
    memory.set(record.id, record)
    return metadata(record)
  }
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite")
    transaction.objectStore(storeName).put(record)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Demo file could not be stored."))
  })
  return metadata(record)
}

export async function getDemoFile(
  id: string,
): Promise<{ metadata: DemoStoredFile; content: Blob } | null> {
  const database = await openDatabase()
  if (!database) {
    const record = memory.get(id)
    return record
      ? { metadata: metadata(record), content: record.content }
      : null
  }
  return new Promise((resolve, reject) => {
    const request = database
      .transaction(storeName, "readonly")
      .objectStore(storeName)
      .get(id)
    request.onsuccess = () => {
      const record = request.result as StoredRecord | undefined
      resolve(
        record ? { metadata: metadata(record), content: record.content } : null,
      )
    }
    request.onerror = () =>
      reject(request.error ?? new Error("Demo file could not be read."))
  })
}

export async function updateDemoFileLink(
  id: string,
  submissionId: string,
): Promise<void> {
  const current = await getDemoFile(id)
  if (!current)
    throw new Error("The selected file is no longer available in demo storage.")
  await putDemoFile(
    new File([current.content], current.metadata.name, {
      type: current.metadata.type,
      lastModified: current.metadata.lastModified,
    }),
    { ...current.metadata, submissionId, id },
  )
}

export function revokeDemoObjectUrl(url: string) {
  URL.revokeObjectURL(url)
}
