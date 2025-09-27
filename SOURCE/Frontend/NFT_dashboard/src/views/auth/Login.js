import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilEnvelopeOpen, cilLockLocked } from '@coreui/icons'
import { API_URL } from '../../Constants.js'
import axios from 'axios'
const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }
const login = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/v1/user/login`, formData)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Login failed' }
    }
}
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await login()
      if (response.statuscode === 200) {
        // Store user data and token
        localStorage.setItem('isLoggedIn', 'true')
        localStorage.setItem('userData', JSON.stringify(response.data.user))
        localStorage.setItem('token', response.data.token)
        navigate('/')
      } else {
        setError(response.message || 'Login failed')
      }
    } catch (error) {
      setError(error.message || 'Login failed')
    }
  }

  return (
    <div className="bg-light min-vh-100 d-flex flex-row align-items-center">
      <CRow className="w-100 justify-content-center">
        <CCol md={6} lg={4}>
          <CCard className="mx-4">
            <CCardHeader className="text-center">
              <h2>Welcome Back</h2>
              <p className="text-muted">Please sign in to continue</p>
            </CCardHeader>
            <CCardBody className="p-4">
              {error && (
                <CAlert color="danger" dismissible onClose={() => setError('')}>
                  {error}
                </CAlert>
              )}
              <CForm onSubmit={handleSubmit}>
                <div className="mb-3">
                  <CFormLabel>Email</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilEnvelopeOpen} />
                    </CInputGroupText>
                    <CFormInput
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                    />
                  </CInputGroup>
                </div>

                <div className="mb-4">
                  <CFormLabel>Password</CFormLabel>
                  <CInputGroup>
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      required
                    />
                  </CInputGroup>
                </div>

                <CButton type="submit" color="primary" className="w-100">
                  Sign In
                </CButton>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}

export default Login 