import React from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import {
  CContainer,
  CHeader,
  CHeaderBrand,
  CHeaderNav,
  CHeaderToggler,
  CNavItem,
  CNavLink,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CSidebar,
  CSidebarBrand,
  CSidebarNav,
  CAvatar,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilBell, cilMenu, cilUser, cilSpeedometer, cilPuzzle, cilPeople, cilMoney, cilSettings, cilAccountLogout, cilEnvelopeOpen, cilCart } from '@coreui/icons'
 
import { API_URL } from 'src/Constants'

const DefaultLayout = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userData')
    navigate('/login')
  }
  let userData = JSON.parse(localStorage.getItem('userData'))

  return (
    <div className="bg-light min-vh-100 d-flex flex-row">
      <CSidebar className="sidebar" style={{ backgroundColor: '#2c3e50' }}>
        <CSidebarBrand className="d-flex">
          <CIcon icon={cilSpeedometer} height={35} className="text-white" />
          <span className="ms-2 text-white h4 mb-0">Admin Panel</span>
        </CSidebarBrand>
        <CSidebarNav className="mt-3">
          <CNavItem>
            <CNavLink to="/" component={Link} className="text-white">
              <CIcon icon={cilSpeedometer} className="nav-icon me-2" />
              Dashboard
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/profile" component={Link} className="text-white">
              <CIcon icon={cilUser} className="nav-icon me-2" />
              Profile
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/nfts" component={Link} className="text-white">
              <CIcon icon={cilPuzzle} className="nav-icon me-2" />
              NFTs
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/users" component={Link} className="text-white">
              <CIcon icon={cilPeople} className="nav-icon me-2" />
              Users
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/coins" component={Link} className="text-white">
              <CIcon icon={cilMoney} className="nav-icon me-2" />
              Coins
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/coin-purchase" component={Link} className="text-white">
              <CIcon icon={cilCart} className="nav-icon me-2" />
              Coin Purchase
              <span className="badge bg-info ms-2">NEW</span>
            </CNavLink>
          </CNavItem>
          <CNavItem>
            <CNavLink to="/contact-forms" component={Link} className="text-white">
              <CIcon icon={cilEnvelopeOpen} className="nav-icon me-2" />
              Contact Forms
            </CNavLink>
          </CNavItem>
        </CSidebarNav>
      </CSidebar>

      <div className="d-flex flex-column flex-grow-1">
        <CHeader className="px-3 bg-white border-bottom">
          <CHeaderToggler>
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>
          <CHeaderNav className="ms-auto d-flex align-items-center">
            <CNavItem>
              <CNavLink href="#" className="position-relative">
                <CIcon icon={cilBell} size="lg" />
                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                  <span className="visually-hidden">New alerts</span>
                </span>
              </CNavLink>
            </CNavItem>
            <CDropdown variant="nav-item" alignment="end">
              <CDropdownToggle className="py-0 pe-0" caret={false}>
                <div className="d-flex align-items-center">
                  <img src={`${API_URL}/${userData?.profile}`} alt="avatar" className="me-2" style={{width: '40px', height: '40px', borderRadius: '50%'}} />
                  <div className="d-none d-md-block">
                    <div className="fw-bold">{userData?.fullname || 'User Name'}</div>
                    <div className="text-medium-emphasis small">{userData?.email || 'user@email.com'}</div>
                  </div>
                </div>
              </CDropdownToggle>
              <CDropdownMenu className="pt-0 mt-2 border-0 shadow">
                <CDropdownItem className="d-flex align-items-center" onClick={() => navigate('/profile')}>
                  <CIcon icon={cilUser} className="me-2" />
                  My Profile
                </CDropdownItem>
                <CDropdownItem className="d-flex align-items-center">
                  <CIcon icon={cilSettings} className="me-2" />
                  Settings
                </CDropdownItem>
                <CDropdownItem className="d-flex align-items-center text-danger" onClick={handleLogout}>
                  <CIcon icon={cilAccountLogout} className="me-2" />
                  Logout
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>
          </CHeaderNav>
        </CHeader>

        <div className="p-4">
          <CContainer fluid>
            <Outlet />
          </CContainer>
        </div>
      </div>
    </div>
  )
}

export default DefaultLayout
