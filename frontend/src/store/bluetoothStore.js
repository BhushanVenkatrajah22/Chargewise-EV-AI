import { create } from 'zustand';

export const useBluetoothStore = create((set) => ({
    devices: [],
    connectedDevice: null,
    status: 'disconnected', // 'disconnected' | 'scanning' | 'connecting' | 'connected' | 'failed'
    isStreaming: false,
    error: null,

    setDevices: (devices) => set({ devices }),
    setStatus: (status) => set({ status, error: null }),
    setConnectedDevice: (device) => set({ connectedDevice: device, status: device ? 'connected' : 'disconnected' }),
    setStreaming: (isStreaming) => set({ isStreaming }),
    setError: (error) => set({ error, status: 'failed' }),
    reset: () => set({ devices: [], connectedDevice: null, status: 'disconnected', isStreaming: false, error: null }),
}));
