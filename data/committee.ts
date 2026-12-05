import type { CommitteeMember } from "@/types";

export const committeeData: {
  steering: CommitteeMember[];
  core: CommitteeMember[];
  coordinators: CommitteeMember[];
} = {
  steering: [
    { role: "Pelindung (Kepala Sekolah)", name: "Sri Sarjiyati, S.Pd., M.Pd.B.I." },
    { role: "Pengarah (Waka Humas)", name: "Anggraeni Ratna Winanti, S.Pd., M.Pd." },
    { role: "Penanggung Jawab (Waka Kesiswaan)", name: "Pargiyatno, S.Pd.Jas., M.Pd." },
  ],
  core: [
    { role: "Ketua", name: "Saad Mubarok" },
    { role: "Wakil Ketua", name: "Dinda Luthfia Putri Nurharis" },
    { role: "Sekretaris", name: "Dista Refky Ayupratiwi" },
    { role: "Sekretaris 1", name: "Nesya Rasnani Saputri" },
    { role: "Bendahara", name: "Rumaisha Wafa Ghaida" },
    { role: "Bendahara 1", name: "Kalin Sabrina Friadi" },
  ],
  coordinators: [
    { role: "Koordinator Acara", name: "Bonar Jejeg Surolae" },
    { role: "Koordinator PDD", name: "Antonius Pandu W." },
    { role: "Koordinator Sponsorship", name: "Anita Rachma M." },
    { role: "Koordinator Humas", name: "Bagus Sefa Ramadhan" },
    { role: "Koordinator Perkap", name: "Brillyan Fathan Mubina" },
    { role: "Koordinator Konsumsi", name: "Luthfi Kharisma Dewi" },
    { role: "Koordinator Keamanan", name: "Ryan Tri Cahyon" },
  ],
};
