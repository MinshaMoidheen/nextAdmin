"use client";

import React, { useState, useEffect } from 'react';
import { 
  useCreateCenterMutation, 
  useGetAllCenterQuery,
  useUpdateCenterMutation,
  useDeleteCenterMutation
} from '../../store/slices/centerSlice';

// TypeScript interfaces
interface CenterFormData {
  centerName: string;
  centerCode: string;
}

interface Center {
  _id: string;
  centerName: string;
  centerCode: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'error';
  isVisible: boolean;
}

// Toast component
const Toast = ({ message, type, isVisible, onClose }: { 
  message: string; 
  type: 'success' | 'error'; 
  isVisible: boolean; 
  onClose: () => void; 
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  const icon = type === 'success' ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-lg shadow-lg text-white ${bgColor} transform transition-all duration-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
      <div className="flex items-center space-x-3">
        {icon}
        <span className="font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-4 text-white hover:text-gray-200 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const Center = () => {
  const [createCenter, { isLoading: isCreating, isSuccess, isError, error }] = useCreateCenterMutation();
  const [updateCenter, { isLoading: isUpdating, isSuccess: isUpdateSuccess, isError: isUpdateError, error: updateError }] = useUpdateCenterMutation();
  const [deleteCenter, { isLoading: isDeleting, isSuccess: isDeleteSuccess, isError: isDeleteError, error: deleteError }] = useDeleteCenterMutation();
  const { data: centersData, isLoading, error: fetchError, isError: isFetchError } = useGetAllCenterQuery({});
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Form data using interface
  const [formData, setFormData] = useState<CenterFormData>({
    centerName: '',
    centerCode: ''
  });
  
  const [editingCenter, setEditingCenter] = useState<Center | null>(null);
  const [deletingCenter, setDeletingCenter] = useState<Center | null>(null);

  // Toast states using interface
  const [toast, setToast] = useState<ToastState>({
    message: '',
    type: 'success',
    isVisible: false
  });

  // Show toast function
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({
      message,
      type,
      isVisible: true
    });
  };

  // Hide toast function
  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Update form data function
  const updateFormData = (field: keyof CenterFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Reset form data function
  const resetFormData = () => {
    setFormData({
      centerName: '',
      centerCode: ''
    });
  };

  // Clear form and close modal on successful creation
  useEffect(() => {
    if (isSuccess) {
      setIsModalOpen(false);
      resetFormData();
      showToast('Center created successfully!', 'success');
    }
  }, [isSuccess]);

  // Clear form and close modal on successful update
  useEffect(() => {
    if (isUpdateSuccess) {
      setIsEditModalOpen(false);
      setEditingCenter(null);
      resetFormData();
      showToast('Center updated successfully!', 'success');
    }
  }, [isUpdateSuccess]);

  // Close delete modal on successful deletion
  useEffect(() => {
    if (isDeleteSuccess) {
      setIsDeleteModalOpen(false);
      setDeletingCenter(null);
      showToast('Center deleted successfully!', 'success');
    }
  }, [isDeleteSuccess]);

  // Show error toasts
  useEffect(() => {
    if (isError && error) {
      const errorMessage = getErrorMessage(error);
      showToast(errorMessage, 'error');
    }
  }, [isError, error]);

  useEffect(() => {
    if (isUpdateError && updateError) {
      const errorMessage = getErrorMessage(updateError);
      showToast(errorMessage, 'error');
    }
  }, [isUpdateError, updateError]);

  useEffect(() => {
    if (isDeleteError && deleteError) {
      const errorMessage = getErrorMessage(deleteError);
      showToast(errorMessage, 'error');
    }
  }, [isDeleteError, deleteError]);

  const handleAddCenter = async () => {
    if (!formData.centerName.trim() || !formData.centerCode.trim()) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await createCenter({ 
        centerName: formData.centerName.trim(), 
        centerCode: formData.centerCode.trim().toUpperCase() 
      }).unwrap();
    } catch (error) {
      // Error is handled by RTK Query and shown in useEffect
      console.error('Failed to create center:', error);
    }
  };

  const handleUpdateCenter = async () => {
    if (!formData.centerName.trim() || !formData.centerCode.trim() || !editingCenter) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await updateCenter({
        centerId: editingCenter._id,
        body: {
          centerName: formData.centerName.trim(),
          centerCode: formData.centerCode.trim().toUpperCase()
        }
      }).unwrap();
    } catch (error) {
      console.error('Failed to update center:', error);
    }
  };

  const handleDeleteCenter = async () => {
    if (!deletingCenter) {
      showToast('No center selected for deletion', 'error');
      return;
    }

    try {
      await deleteCenter(deletingCenter._id).unwrap();
    } catch (error) {
      console.error('Failed to delete center:', error);
    }
  };

  const handleEditClick = (center: Center) => {
    setEditingCenter(center);
    setFormData({
      centerName: center.centerName || '',
      centerCode: center.centerCode  || ''
    });
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (center: Center) => {
    setDeletingCenter(center);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetFormData();
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingCenter(null);
    resetFormData();
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletingCenter(null);
  };

  // Extract centers from the response with fallback
  const centers = centersData?.data || centersData || [];

  // Helper function to get error message
  const getErrorMessage = (error: any) => {
    if (error?.data?.message) return error.data.message;
    if (error?.error) return error.error;
    if (error?.message) return error.message;
    return 'An error occurred';
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <Toast 
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {/* Welcome Card */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-xl font-semibold mb-2">Welcome to Center</h3>
          <p className="text-blue-100">This is your central hub for managing all your activities.</p>
        </div>

        {/* Stats Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Centers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {isLoading ? '...' : Array.isArray(centers) ? centers.length : 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Center
        </button>
      </div>

      {/* Center Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Center List</h4>
        </div>
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-400">Loading centers...</p>
            </div>
          ) : !Array.isArray(centers) || centers.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                {isFetchError ? 'Failed to load centers' : 'No centers found'}
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    S.No
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {centers.map((center: Center, index: number) => (
                  <tr key={center._id || index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {center.centerName  || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {center.centerCode || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleEditClick(center)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                          title="Edit Center"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(center)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                          title="Delete Center"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Center Modal */}
      {isModalOpen && (
        <>
          {/* Modal Backdrop */}
          <div 
            className="fixed inset-0 bg-opacity-50 z-40"
            onClick={handleCloseModal}
          ></div>
          
          {/* Modal Content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-auto">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Center</h3>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label htmlFor="centerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Center Name *
                  </label>
                  <input
                    type="text"
                    id="centerName"
                    value={formData.centerName}
                    onChange={(e) => updateFormData('centerName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter center name"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="centerCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Center Code *
                  </label>
                  <input
                    type="text"
                    id="centerCode"
                    value={formData.centerCode}
                    onChange={(e) => updateFormData('centerCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter center code"
                    required
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCenter}
                  disabled={isCreating || !formData.centerName.trim() || !formData.centerCode.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? 'Adding...' : 'Add Center'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit Center Modal */}
      {isEditModalOpen && (
        <>
          {/* Modal Backdrop */}
          <div 
            className="fixed inset-0 bg-opacity-50 z-40"
            onClick={handleCloseEditModal}
          ></div>
          
          {/* Modal Content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-auto">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Center</h3>
                <button
                  onClick={handleCloseEditModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label htmlFor="editCenterName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Center Name *
                  </label>
                  <input
                    type="text"
                    id="editCenterName"
                    value={formData.centerName}
                    onChange={(e) => updateFormData('centerName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter center name"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="editCenterCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Center Code *
                  </label>
                  <input
                    type="text"
                    id="editCenterCode"
                    value={formData.centerCode}
                    onChange={(e) => updateFormData('centerCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter center code"
                    required
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCloseEditModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateCenter}
                  disabled={isUpdating || !formData.centerName.trim() || !formData.centerCode.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUpdating ? 'Updating...' : 'Update Center'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <>
          {/* Modal Backdrop */}
          <div 
            className="fixed inset-0  bg-opacity-50 z-40"
            onClick={handleCloseDeleteModal}
          ></div>
          
          {/* Modal Content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-auto">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Center</h3>
                <button
                  onClick={handleCloseDeleteModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="flex-shrink-0">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white">Are you sure?</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      This action cannot be undone. This will permanently delete the center{' '}
                      <span className="font-semibold">
                        "{deletingCenter?.centerName }"
                      </span>.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCloseDeleteModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCenter}
                  disabled={isDeleting}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Center'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Center
