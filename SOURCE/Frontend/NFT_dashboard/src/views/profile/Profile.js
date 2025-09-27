import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CForm,
  CFormInput,
  CFormLabel,
  CButton,
  CAlert,
  CInputGroup,
  CInputGroupText,
  CImage,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { 
  cilUser, 
  cilEnvelopeOpen, 
  cilLockLocked,
  cilPhone,
  cilLocationPin,
  cilCalendar,
  cilCloudUpload
} from '@coreui/icons'
import { API_URL } from '../../Constants'
import axios from 'axios'

const Profile = () => {
  const [userData, setUserData] = useState({
    fullname: '',
    email: '',
    profile: '',
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')

  useEffect(() => {
    // Get user data from localStorage
    const storedUserData = localStorage.getItem('userData')
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData))
      setPreviewUrl(`${API_URL}/${JSON.parse(storedUserData).profile}`)
    }
  }, [])

  const handleUserDataChange = (e) => {
    const { name, value } = e.target
    console.log('Input changed:', name, value) // Debug log
    setUserData(prev => {
      const newData = {
        ...prev,
        [name]: value
      }
      console.log('New user data:', newData) // Debug log
      return newData
    })
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      console.log('Updating profile with:', {
        fullname: userData.fullname,
        email: userData.email
      })
      
      const response = await axios.post(
        `${API_URL}/api/v1/user/updateprofile`,
        {
          fullname: userData.fullname,
          email: userData.email
        },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      )
      
      console.log('Profile update response:', response.data)
      if (response.data.statuscode === 200) {
        // Update localStorage with new user data
        const updatedUserData = {
          ...userData,
          fullname: response.data.data.fullname,
          email: response.data.data.email
        }
        localStorage.setItem('userData', JSON.stringify(updatedUserData))
        
        // Update state with new user data
        setUserData(updatedUserData)
        
        // Update user data in localStorage for other components
        const currentUserData = JSON.parse(localStorage.getItem('userData') || '{}')
        const updatedCurrentUserData = {
          ...currentUserData,
          fullname: response.data.data.fullname,
          email: response.data.data.email
        }
        localStorage.setItem('userData', JSON.stringify(updatedCurrentUserData))
        
        setSuccess(response.data.message)
        setTimeout(() => {
          setSuccess('')
          window.location.reload() // Reload page after successful profile update
        }, 3000)
      } else {
        setError(response.data.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Profile update error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to update profile. Please try again.')
      }
    }
  }

  const handlePasswordUpdate = async (e) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match!')
      return
    }

    try {
      const token = localStorage.getItem('token')
      console.log('Updating password with:', {
        oldpassword: passwordData.currentPassword,
        newpassword: passwordData.newPassword
      })
      const response = await axios.post(
        `${API_URL}/api/v1/user/changepassword`,
        {
          oldpassword: passwordData.currentPassword,
          newpassword: passwordData.newPassword
        },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('Password update response:', response.data)
      if (response.data.statuscode === 200) {
        setSuccess(response.data.message)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        })
        setTimeout(() => {
          setSuccess('')
          window.location.reload() // Reload page after successful password update
        }, 3000)
      } else {
        setError(response.data.message || 'Failed to update password')
      }
    } catch (error) {
      console.error('Password update error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to update password. Please try again.')
      }
    }
  }

  const handleProfilePictureUpdate = async () => {
    if (!selectedFile) {
      setError('Please select a file first')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const formData = new FormData()
      formData.append('profile', selectedFile)
      console.log('Updating profile picture with file:', selectedFile.name)

      const response = await axios.post(
        `${API_URL}/api/v1/user/changeprofilepic`,
        formData,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
        }
      )

      console.log('Profile picture update response:', response.data)
      if (response.data.statuscode === 200) {
        const updatedUserData = {
          ...userData,
          profile: response.data.data.profile
        }
        localStorage.setItem('userData', JSON.stringify(updatedUserData))
        setUserData(updatedUserData)
        // Update the preview URL with the new profile picture
        setPreviewUrl(`${API_URL}/${response.data.data.profile}`)
        setSuccess(response.data.message)
        setTimeout(() => {
          setSuccess('')
          window.location.reload() // Reload page after successful profile picture update
        }, 3000)
      } else {
        setError(response.data.message || 'Failed to update profile picture')
      }
    } catch (error) {
      console.error('Profile picture update error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to update profile picture. Please try again.')
      }
    }
  }

  return (
    <>
      <div className="mb-4">
        <h2>Profile Settings</h2>
      </div>

      <CRow>
        <CCol xs={12} md={4}>
          <CCard className="mb-4">
            <CCardBody className="text-center">
              <CImage
                rounded
                src={previewUrl}
                width={150}
                height={150}
                className="mb-3"
              />
              <h4>{userData.fullname}</h4>
              <p className="text-muted">{userData.email}</p>
              <div className="d-flex flex-column gap-2">
                <CFormInput
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="d-none"
                  id="profile-picture-input"
                />
                <CButton 
                  color="primary" 
                  className="w-100"
                  onClick={() => document.getElementById('profile-picture-input').click()}
                >
                  <CIcon icon={cilCloudUpload} className="me-2" />
                  Select New Picture
                </CButton>
                {selectedFile && (
                  <CButton 
                    color="success" 
                    className="w-100"
                    onClick={handleProfilePictureUpdate}
                  >
                    Update Picture
                  </CButton>
                )}
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xs={12} md={8}>
          <CCard className="mb-4">
            <CCardHeader>
              <h4>Personal Information</h4>
            </CCardHeader>
            <CCardBody>
              {success && (
                <CAlert color="success" dismissible onClose={() => setSuccess('')}>
                  {success}
                </CAlert>
              )}
              {error && (
                <CAlert color="danger" dismissible onClose={() => setError('')}>
                  {error}
                </CAlert>
              )}
              <CForm onSubmit={handleProfileUpdate}>
                <div className="mb-3">
                  <CFormLabel>Full Name</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilUser} />
                    </CInputGroupText>
                    <CFormInput
                      type="text"
                      name="fullname"
                      value={userData.fullname}
                      onChange={handleUserDataChange}
                      required
                    />
                  </CInputGroup>
                </div>

                <div className="mb-3">
                  <CFormLabel>Email</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilEnvelopeOpen} />
                    </CInputGroupText>
                    <CFormInput
                      type="email"
                      name="email"
                      value={userData.email}
                      onChange={handleUserDataChange}
                      required
                    />
                  </CInputGroup>
                </div>

                <CButton type="submit" color="primary">
                  Update Profile
                </CButton>
              </CForm>
            </CCardBody>
          </CCard>

          <CCard>
            <CCardHeader>
              <h4>Change Password</h4>
            </CCardHeader>
            <CCardBody>
              <CForm onSubmit={handlePasswordUpdate}>
                <div className="mb-3">
                  <CFormLabel>Current Password</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </CInputGroup>
                </div>

                <div className="mb-3">
                  <CFormLabel>New Password</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </CInputGroup>
                </div>

                <div className="mb-3">
                  <CFormLabel>Confirm New Password</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </CInputGroup>
                </div>

                <CButton type="submit" color="primary">
                  Update Password
                </CButton>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

export default Profile 