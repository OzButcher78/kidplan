
import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useKidPlanner } from '../hooks/useKidPlanner';
import { AVATARS, THEME_COLORS, DAYS_OF_WEEK } from '../constants';
import type { Child, Task, ThemeColorName } from '../types';
import { RewardMode, RecurrenceType } from '../types';
import Avatar from './Avatar';


const SettingsPanel: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const { settings, updateSettings, children, addChild, updateChild, deleteChild } = useKidPlanner();
    
    // Pin states
    const [oldPin, setOldPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [pinError, setPinError] = useState('');
    const [securityError, setSecurityError] = useState('');
    const [isPinSectionVisible, setIsPinSectionVisible] = useState(false);

    // Other settings states
    const [rewardMode, setRewardMode] = useState(settings.rewardMode);
    const [moneyValue, setMoneyValue] = useState(settings.moneyValue);
    const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
    const [pointValue, setPointValue] = useState(settings.pointValue);
    const [customReward, setCustomReward] = useState(settings.customReward);
    const [showWeekends, setShowWeekends] = useState(settings.showWeekends);
    const [showTaskDuration, setShowTaskDuration] = useState(settings.showTaskDuration);
    const [parentEmail, setParentEmail] = useState(settings.parentEmail);
    
    const [editingChild, setEditingChild] = useState<Child | null>(null);
    const [isChildModalOpen, setIsChildModalOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // Reset fields to current settings when modal opens
            setRewardMode(settings.rewardMode);
            setMoneyValue(settings.moneyValue);
            setCurrencySymbol(settings.currencySymbol);
            setPointValue(settings.pointValue);
            setCustomReward(settings.customReward);
            setShowWeekends(settings.showWeekends);
            setShowTaskDuration(settings.showTaskDuration);
            setParentEmail(settings.parentEmail);
            setPinError('');
            setSecurityError('');
            setOldPin('');
            setNewPin('');
            setConfirmPin('');
            setIsPinSectionVisible(!settings.parentPin); // Show if no PIN is set
        }
    }, [isOpen, settings]);

    const handleSave = () => {
        setPinError('');
        setSecurityError('');
        let pinToSave = settings.parentPin;

        if (settings.parentPin) { // Changing PIN
            if (isPinSectionVisible && (oldPin || newPin || confirmPin)) { 
                if (oldPin !== settings.parentPin) { setPinError("Current PIN is incorrect."); return; }
                if (newPin.length < 1 || newPin.length > 6) { setPinError("New PIN must be 1 to 6 digits."); return; }
                if (newPin !== confirmPin) { setPinError("New PINs do not match."); return; }
                pinToSave = newPin;
            }
        } else { // Setting new PIN
            if (newPin || confirmPin) {
                if (newPin.length < 1 || newPin.length > 6) { setPinError("PIN must be 1 to 6 digits."); return; }
                if (newPin !== confirmPin) { setPinError("PINs do not match."); return; }
                pinToSave = newPin;
            }
        }

        updateSettings({ 
            parentPin: pinToSave,
            rewardMode,
            moneyValue: parseFloat(String(moneyValue)),
            currencySymbol,
            pointValue: parseInt(String(pointValue)),
            customReward,
            showWeekends,
            showTaskDuration,
            parentEmail
        });
        onClose();
    };
    
    const handleResetPin = () => {
        setPinError('');
        if (settings.parentEmail) {
            setSecurityError('');
            alert(`A PIN reminder has been sent to ${settings.parentEmail}.\n(For this demo, your PIN is: ${settings.parentPin})`);
        } else {
            setSecurityError("Please enter and save an email to use the 'Send PIN' feature.");
        }
    };

    const handleOpenAddChild = () => {
      setEditingChild(null);
      setIsChildModalOpen(true);
    };

    const handleOpenEditChild = (child: Child) => {
      setEditingChild(child);
      setIsChildModalOpen(true);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Settings">
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Children</h3>
                    <div className="space-y-2">
                        {children.map(child => (
                          <div key={child.id} className="flex items-center justify-between p-2 bg-gray-100 rounded-md">
                            <div className="flex items-center gap-2">
                              <Avatar avatar={child.avatar} />
                              <span className="text-gray-900 font-medium">{child.name}</span>
                            </div>
                            <div>
                              <button onClick={() => handleOpenEditChild(child)} className="text-blue-500 hover:underline px-2">Edit</button>
                              <button onClick={() => deleteChild(child.id)} className="text-red-500 hover:underline px-2">Delete</button>
                            </div>
                          </div>
                        ))}
                    </div>
                     <button onClick={handleOpenAddChild} className="mt-2 w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 border-0">Add Child</button>
                </div>

                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Reward System</h3>
                    <select value={rewardMode} onChange={e => setRewardMode(e.target.value as RewardMode)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900">
                        <option value={RewardMode.POINTS}>Points Mode</option>
                        <option value={RewardMode.MONEY}>Money Mode</option>
                        <option value={RewardMode.CUSTOM}>Custom Reward Mode</option>
                    </select>

                    {rewardMode === RewardMode.POINTS && (
                        <div className="mt-2">
                            <label className="block text-sm font-medium text-gray-700">Points per task</label>
                            <input type="number" value={pointValue} onChange={e => setPointValue(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                        </div>
                    )}
                    {rewardMode === RewardMode.MONEY && (
                        <div className="mt-2 grid grid-cols-3 gap-2">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Amount</label>
                                <input type="number" value={moneyValue} onChange={e => setMoneyValue(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Currency Symbol</label>
                                <input type="text" value={currencySymbol} onChange={e => setCurrencySymbol(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                            </div>
                        </div>
                    )}
                    {rewardMode === RewardMode.CUSTOM && (
                        <div className="mt-2">
                            <label className="block text-sm font-medium text-gray-700">Custom Reward Text</label>
                            <input type="text" value={customReward} onChange={e => setCustomReward(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                        </div>
                    )}
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Planner Display Options</h3>
                  <label className="flex items-center gap-2 mb-2">
                    <input type="checkbox" checked={showWeekends} onChange={e => setShowWeekends(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                    <span className="text-gray-700">Show Saturday & Sunday</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showTaskDuration} onChange={e => setShowTaskDuration(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                    <span className="text-gray-700">Show task duration</span>
                  </label>
                </div>

                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Parent Security</h3>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Parent Email for PIN Reset (Optional)</label>
                        <input 
                            type="email" 
                            value={parentEmail} 
                            onChange={e => {
                                setParentEmail(e.target.value);
                                setSecurityError('');
                            }} 
                            placeholder="parent@example.com" 
                            className="w-full p-2 border border-gray-300 rounded-md mt-1 bg-white text-gray-900" 
                        />
                    </div>
                    {securityError && <p className="text-red-500 text-sm mt-1">{securityError}</p>}


                    <div className="mt-4">
                        {!settings.parentPin || isPinSectionVisible ? (
                            <>
                                {settings.parentPin ? (
                                    <div className="space-y-2 p-3 bg-gray-50 rounded-md border">
                                        <h4 className="font-semibold text-gray-800">Change PIN</h4>
                                        <input type="password" value={oldPin} onChange={e => setOldPin(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="Current PIN" className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                                        <input type="password" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="New PIN (1-6 digits)" className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                                        <input type="password" value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="Confirm New PIN" className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                                        <div className="flex justify-end pt-2">
                                            <button onClick={() => setIsPinSectionVisible(false)} className="text-sm text-gray-600 hover:underline">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2 p-3 bg-gray-50 rounded-md border">
                                        <h4 className="font-semibold text-gray-800">Set Parent PIN</h4>
                                        <p className="text-sm text-gray-500">Set a 1-6 digit numeric PIN to approve weekly tasks.</p>
                                        <input type="password" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="Set PIN (1-6 digits)" className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                                        <input type="password" value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="Confirm PIN" className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="p-3 bg-gray-100 rounded-md flex justify-between items-center">
                                <p className="font-medium text-gray-700">Parent PIN is set.</p>
                                <div className="flex items-center gap-4">
                                    <button onClick={handleResetPin} className="text-sm font-semibold text-blue-600 hover:underline">Send PIN</button>
                                    <button onClick={() => setIsPinSectionVisible(true)} className="text-sm font-semibold text-blue-600 hover:underline">Change PIN</button>
                                </div>
                            </div>
                        )}
                        {pinError && <p className="text-red-500 text-sm mt-1">{pinError}</p>}
                    </div>
                </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
                <button onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 bg-theme-primary text-theme-text rounded-md hover:bg-theme-accent border-0">Save Settings</button>
            </div>
            
            {isChildModalOpen && <ChildEditorModal child={editingChild} onClose={() => setIsChildModalOpen(false)} />}
        </Modal>
    );
};

const ChildEditorModal: React.FC<{child: Child | null, onClose: () => void}> = ({child, onClose}) => {
    const { addChild, updateChild } = useKidPlanner();
    const [name, setName] = useState(child?.name || '');
    const [avatar, setAvatar] = useState(child?.avatar || AVATARS[0]);
    const [themeColor, setThemeColor] = useState<ThemeColorName>(child?.themeColor || 'blue');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name) return;
      if (child) {
        updateChild({ ...child, name, avatar, themeColor });
      } else {
        addChild(name, avatar, themeColor);
      }
      onClose();
    };
  
    return (
      <Modal isOpen={true} onClose={onClose} title={child ? 'Edit Child' : 'Add Child'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Avatar</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {AVATARS.map(av => (
                <button type="button" key={av} onClick={() => setAvatar(av)} className={`p-1 rounded-full ${avatar === av ? 'ring-2 ring-theme-accent' : ''}`}>
                  <Avatar avatar={av} size="large" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Theme Color</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {Object.keys(THEME_COLORS).map(color => (
                <button type="button" key={color} onClick={() => setThemeColor(color as ThemeColorName)} className={`w-8 h-8 rounded-full ${themeColor === color ? 'ring-2 ring-offset-2 ring-black' : ''}`} style={{backgroundColor: THEME_COLORS[color as ThemeColorName].primary}}></button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-theme-primary text-theme-text rounded-md hover:bg-theme-accent border-0">Save Child</button>
          </div>
        </form>
      </Modal>
    );
  }

export default SettingsPanel;