import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CSpinner,
  CAlert,
} from '@coreui/react'
import axios from 'axios'
import { API_URL } from '../../Constants'

const ContactForms = () => {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to view contact forms')
        return
      }

      const response = await axios.get(`${API_URL}/api/v1/contact/all`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.data.statuscode === 200) {
        setContacts(response.data.data)
        setSuccess(response.data.message)
      } else {
        setError('Failed to fetch contact forms')
      }
    } catch (error) {
      console.error('Error fetching contacts:', error)
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else {
        setError('Failed to fetch contact forms')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchContacts()
  }, [])

  return (
    <>
      <div className="mb-4">
        <h2>Contact Forms</h2>
      </div>

      {success && (
        <CAlert color="success" className="mb-3">
          {success}
        </CAlert>
      )}
      {error && (
        <CAlert color="danger" className="mb-3">
          {error}
        </CAlert>
      )}

      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
          <CSpinner />
        </div>
      ) : (
        <CCard>
          <CCardBody>
            <CTable hover responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Name</CTableHeaderCell>
                  <CTableHeaderCell>Email</CTableHeaderCell>
                  <CTableHeaderCell>Subject</CTableHeaderCell>
                  <CTableHeaderCell>Message</CTableHeaderCell>
                  <CTableHeaderCell>Date</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {contacts.map((contact) => (
                  <CTableRow key={contact._id}>
                    <CTableDataCell>{contact.name}</CTableDataCell>
                    <CTableDataCell>{contact.email}</CTableDataCell>
                    <CTableDataCell>{contact.subject}</CTableDataCell>
                    <CTableDataCell>{contact.message}</CTableDataCell>
                    <CTableDataCell>
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CCardBody>
        </CCard>
      )}
    </>
  )
}

export default ContactForms 