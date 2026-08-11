import { NextResponse } from 'next/server';
import { adminDatabase } from '@/lib/firebase-admin';
import { Medicine } from '@/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tagUID, temperature, humidity, location, apiKey } = body;

    // Verify API Key
    if (!apiKey || apiKey !== process.env.TELEMETRY_API_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!tagUID || temperature === undefined || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const timestamp = Date.now();
    
    // Check if medicine exists
    const medRef = adminDatabase.ref(`medicines/${tagUID}`);
    const medSnapshot = await medRef.once('value');
    
    if (!medSnapshot.exists()) {
      return NextResponse.json({ error: 'Medicine not found' }, { status: 404 });
    }

    const medicine = medSnapshot.val() as Medicine;
    
    // Evaluate result status (e.g., if temp is out of bounds, maybe mark as alert)
    const result = (temperature < medicine.minSafeTemp || temperature > medicine.maxSafeTemp) 
      ? 'Alert: Out of safe temperature range' 
      : 'OK';

    // Prepare new checkpoint
    const newCheckpoint = {
      location,
      temperature,
      timestamp,
      humidity: humidity || 0,
      result
    };

    // Update Firebase
    // Push a new checkpoint to the list
    const checkpointsRef = adminDatabase.ref(`medicines/${tagUID}/checkpoints`);
    const newCheckpointRef = checkpointsRef.push();
    await newCheckpointRef.set(newCheckpoint);

    // Update lastScan
    const lastScanRef = adminDatabase.ref(`medicines/${tagUID}/lastScan`);
    await lastScanRef.set(newCheckpoint);

    return NextResponse.json({ success: true, checkpointId: newCheckpointRef.key }, { status: 200 });

  } catch (error) {
    console.error('Telemetry API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
