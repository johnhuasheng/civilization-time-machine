// Publication bins may cross a documented accession, collapse or interruption.
// Retain the source interval on disk and use its intersection for display.
export const reigns: Record<string, [number, number][]> = {
  "Roman Empire": [[-27, 394]],
  "Western Roman Empire": [[395, 476]],
  "Eastern Roman Empire": [[395, 1453]],
  "Roman Republic": [[-509, -27]],
  "Ptolemaic Kingdom": [[-305, -30]],
  "Achaemenid Empire": [[-550, -330]],
  "Qin Dynasty": [[-221, -207]],
  "Han Dynasty": [
    [-206, 8],
    [25, 220],
  ],
  "Shang Dynasty": [[-1600, -1046]],
  "Tang Dynasty": [[618, 907]],
  "Ming Dynasty": [[1368, 1644]],
  "Parthian Empire": [[-247, 224]],
  "Maurya Empire": [[-322, -185]],
  "Aztec Triple Alliance": [[1428, 1521]],
  "Inca Empire": [[1438, 1533]],
};
export const polityNames: Record<string, string> = {
  "Western Roman Empire": "西罗马帝国",
  "Qin Dynasty": "秦朝",
  "Han Dynasty": "汉朝",
  "Early Dynastic Period of Egypt": "埃及早王朝时期",
  "Old Kingdom of Egypt": "埃及古王国",
  "Middle Kingdom of Egypt": "埃及中王国",
  "New Kingdom of Egypt": "埃及新王国",
};
