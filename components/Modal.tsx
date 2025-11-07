
import React from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    // The modal is structured with flexbox to allow the content area to scroll
    // while the header and footer (if any) remain fixed.
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[90vh]"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex-shrink-0 flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                {/* This wrapper makes the content area scrollable */}
                <div className="flex-grow overflow-y-auto p-4">
                    {/* The children prop might be a single element or an array. 
                        If it's an array (like in SettingsPanel with content + footer), 
                        we need to handle them correctly. Let's assume the last child is the footer. */}
                    {React.Children.count(children) > 1 ? (
                        <>
                            <div className="flex-grow">{React.Children.toArray(children).slice(0, -1)}</div>
                            <div className="flex-shrink-0 pt-4">{React.Children.toArray(children).slice(-1)}</div>
                        </>
                    ) : (
                        children
                    )}
                </div>
            </div>
        </div>
    );
};

export default Modal;