"use client"; // Mark this file as a client component

import React, { createContext, useState, useContext, ReactNode } from "react";

// Define the context type
interface AppContextType {
  sharedState: string;
  setSharedState: React.Dispatch<React.SetStateAction<string>>;
  currentNavOption: string;
  setCurrentNavOption: React.Dispatch<React.SetStateAction<string>>;
}

// Create the context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export const AppContextProvider = ({ children }: { children: ReactNode }) => {
  const [sharedState, setSharedState] = useState<string>("Default Content");
  const [currentNavOption, setCurrentNavOption] = useState<string>("files");


  return (
    <AppContext.Provider value={{ sharedState, setSharedState, currentNavOption, setCurrentNavOption }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppContextProvider");
  }
  return context;
};
