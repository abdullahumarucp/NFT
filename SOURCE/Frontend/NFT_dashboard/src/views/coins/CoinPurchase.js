import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormSelect,
  CImage,
} from '@coreui/react'
import axios from 'axios'
import { toast } from 'react-hot-toast'

const CoinPurchase = () => {
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPurchase, setSelectedPurchase] = useState(null)
  const [visible, setVisible] = useState(false)
  const [remarks, setRemarks] = useState('')

  // Get token from localStorage
  const getAuthHeader = () => {
    const token = localStorage.getItem('token')
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  }

  const fetchPurchases = async () => {
    try {
      const response = await axios.get(
        'http://localhost:4000/api/v1/coin-purchase/all',
        {
          ...getAuthHeader(),
          withCredentials: true,
        },
      )
      setPurchases(response.data.data)
      setLoading(false)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch purchase requests')
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPurchases()
  }, [])

  const handleVerify = async (purchaseId, status) => {
    try {
      await axios.patch(
        `http://localhost:4000/api/v1/coin-purchase/verify/${purchaseId}`,
        {
          status,
          adminRemarks: remarks,
        },
        {
          ...getAuthHeader(),
          withCredentials: true,
        },
      )
      toast.success(`Purchase request ${status} successfully`)
      setVisible(false)
      setRemarks('')
      fetchPurchases()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process purchase request')
    }
  }

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
    }
    return (
      <span className={`badge bg-${colors[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Coin Purchase Requests</strong>
          </CCardHeader>
          <CCardBody>
            <CTable hover>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>User</CTableHeaderCell>
                  <CTableHeaderCell>Coin</CTableHeaderCell>
                  <CTableHeaderCell>Amount</CTableHeaderCell>
                  <CTableHeaderCell>Amount to Send</CTableHeaderCell>
                  <CTableHeaderCell>Payment Screenshot</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Created At</CTableHeaderCell>
                  <CTableHeaderCell>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {purchases.map((purchase) => (
                  <CTableRow key={purchase._id}>
                    <CTableDataCell>{purchase.userId.email}</CTableDataCell>
                    <CTableDataCell>{purchase.coinId.name}</CTableDataCell>
                    <CTableDataCell>{purchase.amount}</CTableDataCell>
                    <CTableDataCell>{purchase.amountToSend}</CTableDataCell>
                    <CTableDataCell>
                      <CImage
                        src={`http://localhost:4000/uploads/${purchase.paymentScreenshot}`}
                        width={100}
                        height={100}
                        className="img-thumbnail"
                      />
                    </CTableDataCell>
                    <CTableDataCell>{getStatusBadge(purchase.status)}</CTableDataCell>
                    <CTableDataCell>
                      {new Date(purchase.createdAt).toLocaleDateString()}
                    </CTableDataCell>
                    <CTableDataCell>
                      {purchase.status === 'pending' && (
                        <div className="d-flex gap-2">
                          <CButton
                            color="success"
                            size="sm"
                            onClick={() => {
                              setSelectedPurchase(purchase)
                              setVisible(true)
                              handleVerify(purchase._id, 'approved')
                            }}
                          >
                            Approve
                          </CButton>
                          <CButton
                            color="danger"
                            size="sm"
                            onClick={() => {
                              setSelectedPurchase(purchase)
                              setVisible(true)
                              handleVerify(purchase._id, 'rejected')
                            }}
                          >
                            Reject
                          </CButton>
                        </div>
                      )}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CCardBody>
        </CCard>
      </CCol>

      <CModal visible={visible} onClose={() => setVisible(false)}>
        <CModalHeader>
          <CModalTitle>Add Remarks</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <label className="form-label">Remarks</label>
            <CFormInput
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter remarks (optional)"
            />
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={() => setVisible(false)}>
            Submit
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  )
}

export default CoinPurchase 