import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCardImage,
  CCol,
  CRow,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormLabel,
  CFormInput,
  CFormTextarea,
  CFormSelect,
  CAlert,
  CBadge,
  CSpinner,
  CInputGroup,
  CInputGroupText,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { 
  cilTransfer, 
  cilTrash, 
  cilPlus, 
  cilImage, 
  cilTag, 
  cilText, 
  cilLockLocked, 
  cilAddressBook, 
  cilDollar, 
  cilFolder 
} from '@coreui/icons'
import axios from 'axios'
import { API_URL } from '../../Constants'

const NFTs = () => {
  const [visible, setVisible] = useState(false)
  const [transferModalVisible, setTransferModalVisible] = useState(false)
  const [selectedNFT, setSelectedNFT] = useState(null)
  const [nfts, setNfts] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    image: null,
    imagePreview: '',
    name: '',
    description: '',
    price: '',
  })

  const [transferData, setTransferData] = useState({
    to: '',
  })

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file)
      }))
    }
  }

  const fetchNFTs = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get(
        `${API_URL}/api/v1/nft/all`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('NFTs fetch response:', response.data)
      
      if (response.data.statuscode === 200) {
        // Transform the NFTs data to match our card format
        const transformedNFTs = response.data.data.map(nft => ({
          id: nft._id,
          image: `${API_URL}/${nft.image}`,
          name: nft.name,
          description: nft.description,
          price: nft.price,
          owner: nft.owner,
          creator: nft.creator,
          createdAt: nft.createdAt,
          bids: nft.bids
        }))
        
        setNfts(transformedNFTs)
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to fetch NFTs')
      }
    } catch (error) {
      console.error('NFTs fetch error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to fetch NFTs. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/v1/user/getallusers`)
      
      if (response.data.users) {
        setUsers(response.data.users)
      } else {
        setError('Failed to fetch users')
      }
    } catch (error) {
      console.error('Users fetch error:', error.response?.data || error)
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else {
        setError('Failed to fetch users. Please try again.')
      }
    }
  }

  useEffect(() => {
    fetchNFTs()
    fetchUsers()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('price', formData.price)
      formDataToSend.append('image', formData.image)

      console.log('Creating NFT with data:', {
        name: formData.name,
        description: formData.description,
        price: formData.price,
        image: formData.image
      })

      const response = await axios.post(
        `${API_URL}/api/v1/nft/create`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('NFT creation response:', response.data)
      
      if (response.data.statuscode === 201) {
        // Add the new NFT to the list
        const newNFT = {
          id: response.data.data._id,
          image: `${API_URL}/${response.data.data.image}`,
          name: response.data.data.name,
          description: response.data.data.description,
          price: response.data.data.price,
          owner: response.data.data.owner,
          createdAt: response.data.data.createdAt
        }
        
        setNfts([...nfts, newNFT])
        setVisible(false)
        setFormData({
          image: null,
          imagePreview: '',
          name: '',
          description: '',
          price: '',
        })
        
        // Show success message
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to create NFT')
      }
    } catch (error) {
      console.error('NFT creation error:', error.response?.data || error)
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
        setError('Failed to create NFT. Please try again.')
      }
    }
  }

  const handleDelete = async (nftId) => {
    try {
      const token = localStorage.getItem('token')
      console.log('Deleting NFT with ID:', nftId)

      const response = await axios.delete(
        `${API_URL}/api/v1/nft/${nftId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('NFT deletion response:', response.data)
      
      if (response.data.statuscode === 200) {
        // Remove the NFT from the list
        setNfts(nfts.filter(nft => nft.id !== nftId))
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to delete NFT')
      }
    } catch (error) {
      console.error('NFT deletion error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to delete NFT. Please try again.')
      }
    }
  }

  const handleTransfer = (nft) => {
    // Get the current user's ID from the token
    const token = localStorage.getItem('token')
    if (!token) {
      setError('Please login to transfer NFTs')
      setTimeout(() => setError(''), 3000)
      return
    }

    // Decode the token to get user ID
    try {
       let userdata =JSON.parse(localStorage.getItem('userData'))
       let currentUserId = userdata._id

      if (nft.owner !== currentUserId) {
        setError('You cannot transfer an NFT that you do not own')
        setTimeout(() => setError(''), 3000)
        return
      }
      setSelectedNFT(nft)
      setTransferModalVisible(true)
    } catch (error) {
      console.error('Error decoding token:', error)
      setError('Error verifying ownership')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleTransferSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      console.log('Transferring NFT:', selectedNFT.id, 'to user:', transferData.to)

      const response = await axios.post(
        `${API_URL}/api/v1/nft/transfer/${selectedNFT.id}`,
        { to: transferData.to },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('NFT transfer response:', response.data)
      
      if (response.data.statuscode === 200) {
        // Update the NFT list to reflect the transfer
        setNfts(nfts.map(nft => {
          if (nft.id === selectedNFT.id) {
            return {
              ...nft,
              owner: response.data.data.owner,
              updatedAt: response.data.data.updatedAt
            }
          }
          return nft
        }))
        
        setTransferModalVisible(false)
        setTransferData({ to: '' })
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to transfer NFT')
      }
    } catch (error) {
      console.error('NFT transfer error:', error.response?.data || error)
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else {
        setError('Failed to transfer NFT. Please try again.')
      }
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleTransferChange = (e) => {
    const { name, value } = e.target
    setTransferData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <h2 className="mb-0">My NFTs</h2>
        <CButton color="primary" onClick={() => setVisible(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Add New NFT
        </CButton>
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
        <CRow>
          {nfts.map((nft) => (
            <CCol key={nft.id} xs={12} sm={6} lg={4}>
              <CCard className="mb-4 h-100">
                <CCardImage orientation="top" src={nft.image} style={{ height: '200px', objectFit: 'cover' }} />
                <CCardBody className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h4 className="mb-0">{nft.name}</h4>
                  </div>
                  <p className="text-muted mb-2">{nft.description}</p>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">Price:</span>
                      <span className="fw-bold">${nft.price}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">Bids:</span>
                      <span className="fw-bold">{nft.bids?.length || 0}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="text-muted">Created:</span>
                      <span className="fw-bold">{new Date(nft.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="d-flex gap-2">
                      {nft.owner === JSON.parse(localStorage.getItem('userData'))?._id ? (
                        <CButton 
                          color="primary" 
                          onClick={() => handleTransfer(nft)}
                          className="flex-grow-1"
                        >
                          <CIcon icon={cilTransfer} className="me-2" />
                          Transfer
                        </CButton>
                      ) : (
                        <CButton 
                          color="secondary" 
                          disabled
                          className="flex-grow-1"
                        >
                          <CIcon icon={cilTransfer} className="me-2" />
                          Transferred
                        </CButton>
                      )}
                      <CButton 
                        color="danger" 
                        onClick={() => handleDelete(nft.id)}
                        className="flex-grow-1"
                      >
                        <CIcon icon={cilTrash} className="me-2" />
                        Delete
                      </CButton>
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          ))}
        </CRow>
      )}

      {/* Add NFT Modal */}
      <CModal visible={visible} onClose={() => setVisible(false)} size="lg">
        <CModalHeader onClose={() => setVisible(false)}>
          <CModalTitle>Add New NFT</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleSubmit} className="needs-validation" noValidate>
            <div className="row">
              <div className="col-md-6 mb-3">
                <CFormLabel>NFT Image</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilImage} />
                  </CInputGroupText>
                  <CFormInput
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />
                </CInputGroup>
                {formData.imagePreview && (
                  <div className="mt-2">
                    <img 
                      src={formData.imagePreview} 
                      alt="Preview" 
                      style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </div>

              <div className="col-md-6 mb-3">
                <CFormLabel>Name</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilTag} />
                  </CInputGroupText>
                  <CFormInput
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter NFT name"
                    required
                  />
                </CInputGroup>
              </div>
            </div>

            <div className="mb-3">
              <CFormLabel>Description</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilText} />
                </CInputGroupText>
                <CFormTextarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter NFT description"
                  rows="3"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Price</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilDollar} />
                </CInputGroupText>
                <CFormInput
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                />
              </CInputGroup>
            </div>

            <CAlert color="info" className="mt-3">
              <h5 className="alert-heading">Important Notes</h5>
              <ul className="mb-0">
                <li>Make sure the image is clear and represents your NFT well</li>
                <li>Provide a descriptive name for your NFT</li>
                <li>Write a detailed description of your NFT</li>
                <li>Set a reasonable price for your NFT</li>
              </ul>
            </CAlert>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleSubmit}>
            <CIcon icon={cilPlus} className="me-2" />
            Add NFT
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Transfer NFT Modal */}
      <CModal visible={transferModalVisible} onClose={() => setTransferModalVisible(false)} size="lg">
        <CModalHeader onClose={() => setTransferModalVisible(false)}>
          <CModalTitle>Transfer NFT</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {selectedNFT && (
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <img 
                  src={selectedNFT.image} 
                  alt={selectedNFT.name}
                  style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                  className="me-3"
                />
                <div>
                  <h5 className="mb-1">{selectedNFT.name}</h5>
                  <p className="text-muted mb-1">Price: ${selectedNFT.price}</p>
                </div>
              </div>
            </div>
          )}
          <CForm onSubmit={handleTransferSubmit}>
            <div className="mb-3">
              <CFormLabel>Select User to Transfer To</CFormLabel>
              <CFormSelect
                name="to"
                value={transferData.to}
                onChange={handleTransferChange}
                required
                className="form-select-lg"
              >
                <option value="">Select a user</option>
                {users.map(user => (
                  <option key={user._id} value={user._id}>
                    {user.fullname} ({user.email})
                  </option>
                ))}
              </CFormSelect>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setTransferModalVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleTransferSubmit}>
            <CIcon icon={cilTransfer} className="me-2" />
            Transfer NFT
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default NFTs 