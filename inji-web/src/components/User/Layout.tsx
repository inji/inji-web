import React, {useEffect, useRef} from 'react';
import {Sidebar} from './Sidebar';
import {Header} from './Header';
import {Footer} from '../PageTemplate/Footer';
import {useSelector} from 'react-redux';
import {RootState} from '../../types/redux';
import {getCredentialTypeDisplayObjectForCurrentLanguage, getDirCurrentLanguage} from '../../utils/i18n';
import {Outlet, useLocation} from 'react-router-dom';
import DashboardBgTop from '../../assets/Background.svg';
import DashboardBgBottom from '../../assets/DashboardBgBottom.svg';
import {IconActionButton} from '../Common/Buttons/IconActionButton';
import {CrossIcon} from '../Common/Icons/CrossIcon';
import LayoutStyles from "../Common/LayoutStyles";
import {useDownloadSessionDetails} from '../../hooks/User/useDownloadSession';
import {useTranslation} from "react-i18next";
import {showToast} from "../Common/toast/ToastWrapper";
import {CloseButtonProps} from "react-toastify/dist/components";
import {RequestStatus, ROUTES} from "../../utils/constants";
import { LogoutConfirmationModal } from '../../modals/LogoutConfirmationModal';
import { useUser } from '../../hooks/User/useUser';
import { useApi } from '../../hooks/useApi';
import { api } from '../../utils/api';

export const Layout: React.FC = () => {
    const {t} = useTranslation('Layout')
    const language = useSelector((state: RootState) => state.common.language);
    const location = useLocation();
    const headerRef = useRef<HTMLDivElement>(null);
    const footerRef = useRef<HTMLDivElement>(null);
    const [headerHeight, setHeaderHeight] = React.useState(0);
    const [footerHeight, setFooterHeight] = React.useState(0);
    const [showLogoutModal, setShowLogoutModal] = React.useState(false);
    const {
        latestDownloadedSessionId,
        downloadInProgressSessions,
        setLatestDownloadedSessionId,
        currentSessionDownloadId,
        removeSession
    } = useDownloadSessionDetails();
    const { removeUser, isUserLoggedIn } = useUser();
    const logoutRequestApi = useApi();
    const isAuthorizeRoute = location.pathname === ROUTES.USER_AUTHORIZE;

    const NAV_GUARD_SESSION_KEY = 'navGuardInstalled';

    const historyUrl = `${location.pathname}${location.search ?? ''}${location.hash ?? ''}`;

    // Refs to avoid stale closure in popstate handler (full URL for history API; pathname for route checks)
    const historyUrlRef = useRef(historyUrl);
    const pathnameRef = useRef(location.pathname);
    const isUserLoggedInRef = useRef(isUserLoggedIn);

    // Update refs when values change
    useEffect(() => {
        historyUrlRef.current = `${location.pathname}${location.search ?? ''}${location.hash ?? ''}`;
        pathnameRef.current = location.pathname;
        isUserLoggedInRef.current = isUserLoggedIn;
    }, [location.pathname, location.search, location.hash, isUserLoggedIn]);

    useEffect(() => {
        const updateHeights = () => {
            const headerHeight =
                headerRef.current?.getBoundingClientRect().height ?? 0;
            const footerHeight =
                footerRef.current?.getBoundingClientRect().height ?? 0;
            setHeaderHeight(headerHeight);
            setFooterHeight(footerHeight);
        };

        updateHeights();
        window.addEventListener('resize', updateHeights);
        return () => window.removeEventListener('resize', updateHeights);
    }, []);

    useEffect(() => {
        // `/user/authorize` has its own back-navigation leave warning guard.
        // Layout-level back guard would override it (and can bounce to login flow),
        // so skip installing the Layout guard on this route.
        if (isAuthorizeRoute) return;

        const onPopState = (e: PopStateEvent) => {
            const state = e.state as any;

            if (state?.logoutConfirmationGuard) {
                if (pathnameRef.current === ROUTES.USER_HOME && isUserLoggedInRef.current?.()) {
                    setShowLogoutModal(true);
                    // Keep user on the active entry without growing history
                    window.history.go(1);
                    return;
                }
                // Other /user/* routes: silent bounce to block IdP exposure
                window.history.go(1);
            }
        };
        try {
            let isGuardInstalledInSession = false;
            try {
                isGuardInstalledInSession = window.sessionStorage.getItem(NAV_GUARD_SESSION_KEY) === 'true';
            } catch (e) {
                console.warn('[nav-guard] Unable to access sessionStorage', e);
            }
            
            // Install guard only once per tab session to avoid growing history on each navigation.
            if (!isGuardInstalledInSession) {
                window.history.replaceState(
                    { logoutConfirmationGuard: true},
                    '',
                    historyUrlRef.current
                );
                // push the actual visible page state (no extra flag) so Back lands on guard
                window.history.pushState(
                    {},
                    '',
                    historyUrlRef.current
                );
                try {
                    window.sessionStorage.setItem(NAV_GUARD_SESSION_KEY, 'true');
                } catch (e) {
                    console.warn('[nav-guard] Unable to persist guard flag in sessionStorage', e);
                }
            } 

            window.addEventListener('popstate', onPopState);
            return () => window.removeEventListener('popstate', onPopState);
        } catch (err) {
            console.warn('Navigation guard setup failed:', err);
        }
        // Install/refresh whenever the current /user/* location changes
    }, [location.pathname, isAuthorizeRoute]);

    const logoutCleanup = () => {
        window.sessionStorage.removeItem(NAV_GUARD_SESSION_KEY);
        removeUser?.();
        setShowLogoutModal(false);
        window.location.replace(ROUTES.ROOT);
    };

    const handleLogout = async () => {
        try {
            const response = await logoutRequestApi.fetchData({
                apiConfig: api.userLogout,
            });
            if (response.ok()) {
                logoutCleanup();
            } else {
                const parsedErrors = (response.error as any)?.response?.data?.errors;
                const errorCode = parsedErrors?.[0]?.errorCode;
                if (errorCode === 'user_logout_error') {
                    logoutCleanup();
                } else {
                    throw new Error(parsedErrors?.[0]?.errorMessage || 'Logout failed');
                }
            }
        } catch (error) {
            // As a fallback, clear client state and redirect
            logoutCleanup();
        }
    };
    const handleStayOnPage = () => {
        setShowLogoutModal(false);
    };

    useEffect(() => {
            if (latestDownloadedSessionId && !currentSessionDownloadId) {
                const session = downloadInProgressSessions[latestDownloadedSessionId];
                if (session) {
                    const credentialTypeDisplayName =
                        getCredentialTypeDisplayObjectForCurrentLanguage(
                            session.credentialTypeDisplayObj,
                            language
                        ).name;
                    const {downloadStatus} = session;

                    const toastOptions = {
                        limit: 1,
                        autoClose: 3000,
                        icon: undefined,
                        closeButton: handleToasterCloseButton,
                        style: {
                            marginTop: headerHeight + 5,
                        },
                        className: ({type}: any) => {
                            const toastType = type ?? 'default';
                            return `${getToasterBackgroundColor(toastType)} ${LayoutStyles.toastContainerBase}`;
                        }
                    };
                    const toastMessage = downloadStatus === RequestStatus.DONE
                        ? t('VCDownload.success', {cardType: credentialTypeDisplayName})
                        : t('VCDownload.error', {cardType: credentialTypeDisplayName})

                    showToast({
                            message: toastMessage,
                            type: downloadStatus === RequestStatus.DONE ? 'success' : 'error',
                            options: {...toastOptions}
                        }
                    );
                    setLatestDownloadedSessionId(null);
                    removeSession(latestDownloadedSessionId);
                }
            }
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [latestDownloadedSessionId, downloadInProgressSessions, setLatestDownloadedSessionId, removeSession]
    )
    ;

    const contextClassMap = {
        success: LayoutStyles.successToastContainer,
        error: LayoutStyles.errorToastContainer,
        default: ''
    };

    const getToasterBackgroundColor = (type: string) => {
        return contextClassMap[type as keyof typeof contextClassMap];
    };

    const handleToasterCloseButton = ({closeToast}: CloseButtonProps) => (
        <IconActionButton
            testId="btn-close-icon-container"
            ariaLabel="Close"
            onClick={(e) => {
                e.stopPropagation();
                closeToast(e);
            }}
            icon={<CrossIcon className={LayoutStyles.closeIcon}/>}
        />
    );

    return (
        <div
            className={LayoutStyles.mainContainer}
            dir={getDirCurrentLanguage(language)}
        >
            <Header
                headerRef={headerRef}
                headerHeight={headerHeight}
                disableProfileDropdown={isAuthorizeRoute}
                disableLogoNavigation={isAuthorizeRoute}
            />

            <div
                className={LayoutStyles.contentContainer}
                style={{
                    marginTop: headerHeight,
                    marginBottom: footerHeight,
                    zIndex: 0
                }}
            >
                <Sidebar disabled={isAuthorizeRoute} />
                <div
                    className={LayoutStyles.sidebarAndOutletContainer}
                    style={{zIndex: 1}}
                >
                    <img
                        src={DashboardBgTop}
                        alt="Gradient Top Background"
                        className={LayoutStyles.dashboardBgTop}
                    />

                    <img
                        src={DashboardBgBottom}
                        alt="Gardient Bottom Background"
                        className={LayoutStyles.dashboardBgBottom}
                    />

                    <div className={LayoutStyles.outletWrapper} data-vp-scroll-container>
                        <div className={LayoutStyles.outletInner}>
                            <Outlet />
                        </div>
                    </div>

                </div>
            </div>

            {/* Logout confirmation shown only when user tries to go back from /user/home */}
            <LogoutConfirmationModal
                isOpen={showLogoutModal}
                onLogout={handleLogout}
                onStayOnPage={handleStayOnPage}
                testId="logout-confirmation"
            />

            <Footer footerRef={footerRef}/>
        </div>
    );
};