'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';
import type { Vehicle, MaintenanceTask } from '@/lib/types';
import { MOCK_VEHICLES, MOCK_MAINTENANCE_TASKS } from '@/lib/mock-data';

interface AppContextType {
  vehicles: Vehicle[];
  maintenanceTasks: MaintenanceTask[];
  getVehicleById: (id: string) => Vehicle | undefined;
  getTasksByVehicleId: (vehicleId: string) => MaintenanceTask[];
  addVehicle: (vehicleData: Omit<Vehicle, 'id'>) => void;
  addMaintenanceTask: (taskData: Omit<MaintenanceTask, 'id'>) => void;
  updateTaskStatus: (taskId: string, status: MaintenanceTask['status']) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>(MOCK_MAINTENANCE_TASKS);

  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    if (vehicles.length >= 4) {
        // In a real app, you'd use the toaster to show an error.
        console.error("Cannot add more than 4 vehicles.");
        alert("You have reached the maximum of 4 vehicles.");
        return;
    }
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: Date.now().toString(),
    };
    setVehicles((prev) => [...prev, newVehicle]);
  };

  const addMaintenanceTask = (taskData: Omit<MaintenanceTask, 'id'>) => {
    const newTask: MaintenanceTask = {
      ...taskData,
      id: Date.now().toString(),
    };
    setMaintenanceTasks((prev) => [...prev, newTask]);
  };
  
  const getVehicleById = (id: string) => {
    return vehicles.find((v) => v.id === id);
  };

  const getTasksByVehicleId = (vehicleId: string) => {
    return maintenanceTasks.filter((task) => task.vehicleId === vehicleId);
  };

  const updateTaskStatus = (taskId: string, status: MaintenanceTask['status']) => {
    setMaintenanceTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, status } : task
      )
    );
  };

  const value = {
    vehicles,
    maintenanceTasks,
    getVehicleById,
    getTasksByVehicleId,
    addVehicle,
    addMaintenanceTask,
    updateTaskStatus
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
