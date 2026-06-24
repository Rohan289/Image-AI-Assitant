import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type EditorState = {
    image : string | null;
    prompt : string;
    history : string[];
    historyIndex: number;
    isLoading : boolean;
    showHistory : boolean;
    setImage : (ImageData : string) => void;
    setPrompt : (prompt : string) => void;
    generateEdit : () => void;
    setHistory: (history: string[]) => void;
    toggleHistory : () => void; 
    setHistoryIndex: (index: number) => void;
    setLoading : (val : boolean) => void;
    undo : () => void;
    redo : () => void;
}
export const useEditorStore = create<EditorState>()(devtools(
    (set,get) => ({
        image : null,
        isLoading : false,
        prompt : "",
        history: [],
        historyIndex: 0,
        showHistory : false,
        setImage: (imageData: string) =>
            set(() => ({
              image: imageData,
              history: [imageData],
            })),
        setHistory: (history) => set({ history }),
        setHistoryIndex: (index: number) => {
          const state = get();
          return set({
            historyIndex: index,
            image: state.history[index],
          });
        },
        undo : () => {
            const state = get();
            const newIndex = Math.max(state.historyIndex - 1, 0);
            set({
                image : state.history[newIndex],
                historyIndex: newIndex,
            })
        },
        redo : () => {
            const state = get();
            const newIndex = Math.min(state.historyIndex + 1, state.history.length - 1);
            set({
                image : state.history[newIndex],
                historyIndex: newIndex,
            })
        },
        toggleHistory : () => {
            const state = get();
            if(state.history.length === 0) return;
            set({
                showHistory : !state.showHistory
            })
        },
        setLoading : (val) => {
            set({
                isLoading : val
            })
        },
        generateEdit : async () => {
            const state = get();
            set({ isLoading : true });
            const response = await fetch("/api/edit-image", {
                method : 'POST',
                headers : {
                    'content-type' : 'application/json',
                },
                body : JSON.stringify({imageBase64 : state.image, prompt : state.prompt})
            })
            if(!response.ok){
                set({ isLoading : false });
                console.error("Failed to generate edit", await response.text());
                return;
            }
            const data = await response.json();

            const clonedHistory = [...state.history, data.result];
            set(() => ({
                image: data.result,
                history: clonedHistory,
                historyIndex: state.history.length,
                isLoading : false
              }));
            console.log("Received response from server", data);
        },
        setPrompt : (prompt : string) => set(() => ({ prompt }))
    })
));