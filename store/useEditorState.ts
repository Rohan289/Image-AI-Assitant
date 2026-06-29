import { FileUIPart } from 'ai';
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type EditorState = {
    image : string | null;
    prompt : string;
    history : string[];
    historyIndex: number;
    isLoading : boolean;
    showHistory : boolean;
    userFiles : FileUIPart[];
    setUserFiles : (val : FileUIPart[]) => void;
    setImage : (ImageData : string) => void;
    setPrompt : (prompt : string) => void;
    generateEdit : () => void;
    setHistory: (history: string[]) => void;
    toggleHistory : () => void; 
    setHistoryIndex: (index: number) => void;
    setLoading : (val : boolean) => void;
    undo : () => void;
    redo : () => void;
    applyFilter : (prompt : string) => void;
    applyExpansion : (aspectRatio : string) => void;
}
export const useEditorStore = create<EditorState>()(devtools(
    (set,get) => ({
        image : null,
        isLoading : false,
        prompt : "",
        history: [],
        userFiles : [],
        historyIndex: 0,
        showHistory : false,
        setImage: (imageData: string) =>
            set(() => ({
              image: imageData,
              history: [imageData],
            })),
        setHistory: (history) => set({ history }),
        setUserFiles : (files : FileUIPart[]) => set({ userFiles : files }),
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
                body : JSON.stringify({imageBase64 : state.image, prompt : state.prompt,userFiles : state.userFiles})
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
        setPrompt : (prompt : string) => set(() => ({ prompt })),
        applyFilter : async (prompt : string) => {
            // This function can be implemented to apply a filter based on the prompt.
            set({ isLoading : true });
            const state = get();
            const finalPrompt = `${prompt}
            TECHNICAL CONSTRAINTS:
            1. STRICTLY PRESERVE COMPOSITION. Do not change the subject's position, pose, or orientation in the image. The subject must remain in the same location and maintain the same posture as in the original image.
            2. STRICTLY PRESERVE BACKGROUND. Do not alter or remove any elements of the background. The background must remain exactly as it is in the original image, with no modifications or omissions.
            3. STRICTLY PRESERVE COLOR SCHEME. Do not change the color palette of the image. All colors must remain consistent with the original image, without any alterations to hue, saturation, or brightness.
            4. STRICTLY PRESERVE TEXTURE AND DETAIL. Do not smooth out or blur any textures or details in the image. All fine details and textures must be maintained as they are in the original image.
            5. STRICTLY PRESERVE LIGHTING AND SHADOWS. Do not modify the lighting conditions or shadow placements in the image. The light sources and shadow directions must remain unchanged from the original image.
            6. STRICTLY PRESERVE IMAGE QUALITY. Do not introduce any noise, artifacts, or distortions into the image. The overall quality and resolution of the image must remain as high as in the original, without any degradation.
            7. STRICTLY PRESERVE SUBJECT IDENTITY. Do not alter the identity or appearance of the subject in any way. The subject's facial features, expressions, and distinguishing characteristics must remain intact and recognizable.
            8. STRICTLY PRESERVE ORIGINAL INTENT. Do not change the artistic intent or message conveyed by the image. The overall mood, theme, and purpose of the image must be preserved exactly as intended in the original.
            9. STRICTLY PRESERVE COMPOSITIONAL BALANCE. Do not disrupt the visual balance or harmony of the image. All elements must remain proportionally arranged and aesthetically consistent with the original composition.
            10. STRICTLY PRESERVE CONTEXTUAL INTEGRITY. Do not remove or alter any contextual elements that contribute to the meaning or narrative of the image. All contextual cues must remain intact and unaltered from the original image.
            OUTPUT FORMAT:
            1. This is a style transfer. Keep the underlying structure of the original image intact while applying the specified style. The output image must retain the original composition, background, color scheme, texture, lighting, and subject identity, while incorporating the desired stylistic changes.
            `;
            const response = await fetch("/api/edit-image", {
                method : 'POST',
                headers : {
                    'content-type' : 'application/json',
                },
                body : JSON.stringify({imageBase64 : state.image, prompt : finalPrompt})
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
        applyExpansion : async (aspectRatio : string) => {
            set({ isLoading : true });
            const state = get();
            if(!state.image) return;
            const basePrompt = `High fidelity outpainting. Analyse the visual context of the original image and seamlessly extend the scenery into the empty
            areas. Ensure the person's face and features remain completely unchanged.
            TECHNICAL CONSTRAINTS:
            1. STRICTLY PRESERVE COMPOSITION. Do not change the subject's position, pose, or orientation in the image. The subject must remain in the same location and maintain the same posture as in the original image.
            2. STRICTLY PRESERVE BACKGROUND. Do not alter or remove any elements of the background. The background must remain exactly as it is in the original image, with no modifications or omissions.
            3. STRICTLY PRESERVE COLOR SCHEME. Do not change the color palette of the image. All colors must remain consistent with the original image, without any alterations to hue, saturation, or brightness.
            4. STRICTLY PRESERVE TEXTURE AND DETAIL. Do not smooth out or blur any textures or details in the image. All fine details and textures must be maintained as they are in the original image.
            5. STRICTLY PRESERVE LIGHTING AND SHADOWS. Do not modify the lighting conditions or shadow placements in the image. The light sources and shadow directions must remain unchanged from the original image.
            6. STRICTLY PRESERVE IMAGE QUALITY. Do not introduce any noise, artifacts, or distortions into the image. The overall quality and resolution of the image must remain as high as in the original, without any degradation.
            7. STRICTLY PRESERVE SUBJECT IDENTITY. Do not alter the identity or appearance of the subject in any way. The subject's facial features, expressions, and distinguishing characteristics must remain intact and recognizable.
            8. STRICTLY PRESERVE ORIGINAL INTENT. Do not change the artistic intent or message conveyed by the image. The overall mood, theme, and purpose of the image must be preserved exactly as intended in the original.
            9. STRICTLY PRESERVE COMPOSITIONAL BALANCE. Do not disrupt the visual balance or harmony of the image. All elements must remain proportionally arranged and aesthetically consistent with the original composition.
            10. STRICTLY PRESERVE CONTEXTUAL INTEGRITY. Do not remove or alter any contextual elements that contribute to the meaning or narrative of the image. All contextual cues must remain intact and unaltered from the original image.
            OUTPUT FORMAT:
            1. This is a style transfer. Keep the underlying structure of the original image intact while applying the specified style. The output image must retain the original composition, background, color scheme, texture, lighting, and subject identity, while incorporating the desired stylistic changes.
            2. The output image must have an aspect ratio of ${aspectRatio}.
            `;
            const userPrompt = state.prompt ? `Additional context/subject for extension ${state.prompt}` : "";
            const combinedPrompt = `${basePrompt} ${userPrompt}`;

            const response = await fetch("/api/edit-image", {
                method : 'POST',
                headers : {
                    'content-type' : 'application/json',
                },
                body : JSON.stringify({imageBase64 : state.image, prompt : combinedPrompt, aspectRatio : aspectRatio})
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
        }
    })
));