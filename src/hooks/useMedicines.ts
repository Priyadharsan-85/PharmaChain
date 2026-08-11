import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { database } from "@/lib/firebase";
import { Medicine } from "@/types";

export function useMedicines() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Listen to Firebase connection state
    const connectedRef = ref(database, ".info/connected");
    const unsubConnected = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        setConnected(true);
      } else {
        setConnected(false);
      }
    });

    // Listen to medicines data
    const medicinesRef = ref(database, "medicines");
    const unsubMedicines = onValue(medicinesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const medsArray: Medicine[] = Object.entries(data).map(([tagUID, val]: [string, any]) => ({
          ...val,
          tagUID,
          checkpoints: val.checkpoints ? Object.values(val.checkpoints) : []
        }));
        
        // Sort by most recent scan timestamp descending
        medsArray.sort((a, b) => {
          const aTime = a.lastScan?.timestamp || 0;
          const bTime = b.lastScan?.timestamp || 0;
          return bTime - aTime;
        });
        
        setMedicines(medsArray);
      } else {
        setMedicines([]);
      }
      setLoading(false);
    });

    return () => {
      unsubConnected();
      unsubMedicines();
    };
  }, []);

  return { medicines, loading, connected };
}
