import { getDownloadURL, getStorage, ref } from 'firebase/storage'
import { db } from '../config/firebase'

// Mesma app Firebase do Firestore; o Storage vem no pacote `firebase` já instalado (sem dependência nova).
const storage = getStorage(db.app)

/** Endereço temporário para mostrar ou descarregar uma fotografia guardada no Storage (D-09). */
export function getTicketPhotoUrl(path) {
  return getDownloadURL(ref(storage, path))
}
