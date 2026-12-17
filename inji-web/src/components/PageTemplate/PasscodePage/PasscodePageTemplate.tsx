import React from 'react';
import BackArrowIcon from '../../../assets/BackArrowIcon.svg';
import {BackgroundDecorator} from '../../Common/BackgroundDecorator';
import {IconActionButton} from '../../Common/Buttons/IconActionButton';
import {CrossIcon} from '../../Common/Icons/CrossIcon';
import {PasscodePageTemplateStyles} from "./PasscodePageTemplateStyles";
import {User} from "../../../types/data";
import {convertStringIntoPascalCase} from "../../../utils/misc";

interface PasscodePageTemplateProps {
    title: string;
    subtitle: string;
    error?: string | null;
    onErrorClose?: () => void;
    content: React.ReactNode;
    testId: string;
    contentTestId: string;
    onBack?: () => void;
    user?: User | null;
}

export const PasscodePageTemplate: React.FC<PasscodePageTemplateProps> = ({
                                                                              title,
                                                                              subtitle,
                                                                              error,
                                                                              onErrorClose,
                                                                              content,
                                                                              testId,
                                                                              contentTestId,
                                                                              onBack,
                                                                              user
                                                                          }) => {
    return (
        <div
            data-testid={`${testId}-page`}
            className={PasscodePageTemplateStyles.overlay}
        >
            <div className={PasscodePageTemplateStyles.container}>
                <BackgroundDecorator testId={`backdrop-${testId}`}/>

                <div className={PasscodePageTemplateStyles.contentWrapper}>
                    <div className={PasscodePageTemplateStyles.titleContainer}>
                        {user && (
                            <div 
                                className={PasscodePageTemplateStyles.userProfileContainer}
                                data-testid={`user-profile-${testId}`}
                            >
                                <div className={PasscodePageTemplateStyles.userProfilePictureContainer}>
                                    {user.profilePictureUrl ? (
                                        <img
                                            src={user.profilePictureUrl}
                                            alt={user.displayName ? `Profile picture for ${convertStringIntoPascalCase(user.displayName)}` : 'Profile'}
                                            className={PasscodePageTemplateStyles.userProfilePicture}
                                            referrerPolicy="no-referrer"
                                        />
                                    ) : (
                                        <div
                                            className={PasscodePageTemplateStyles.userProfileInitials}
                                            role="img"
                                            aria-label={user.displayName ? `Profile initials for ${convertStringIntoPascalCase(user.displayName)}` : 'Profile initials'}
                                        >
                                            {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                    )}
                                </div>
                                <span className={PasscodePageTemplateStyles.userProfileName}>
                                    {convertStringIntoPascalCase(user.displayName)}
                                </span>
                            </div>
                        )}
                        <h1
                            className={PasscodePageTemplateStyles.title}
                            data-testid={`title-${testId}`}
                        >
                            {title}
                        </h1>
                        {
                            onBack ? (
                                <div className={PasscodePageTemplateStyles.subTitle.container}>
                                    <IconActionButton
                                        onClick={onBack}
                                        testId="btn-back-arrow-container"
                                        className={PasscodePageTemplateStyles.subTitle.backArrowButton}
                                        icon={<img data-testid="icon-back-arrow" src={BackArrowIcon} alt="Back Arrow"/>}
                                    />
                                    <p
                                        className={PasscodePageTemplateStyles.subTitle.content}
                                        data-testid={`subtitle-${testId}`}
                                    >
                                        {subtitle}
                                    </p>
                                </div>
                            ) : <p
                                className={PasscodePageTemplateStyles.description}
                                data-testid={`${testId}-description`}
                            >
                                {subtitle}
                            </p>
                        }
                    </div>

                    <div
                        className={PasscodePageTemplateStyles.errorAndContentContainer}
                        data-testid={contentTestId}
                    >
                        {error && (
                            <div
                                className={PasscodePageTemplateStyles.errorContainer}
                                data-testid={`error-${testId}`}
                            >
                                <div className={PasscodePageTemplateStyles.errorContentWrapper}>
                                    <div className={PasscodePageTemplateStyles.errorTextContainer}>
                                        <span data-testid={`error-msg-${testId}`}
                                              className={PasscodePageTemplateStyles.errorText}>
                                          {error}
                                        </span>
                                    </div>
                                    {onErrorClose && (
                                        <div className={PasscodePageTemplateStyles.closeButtonContainer}>
                                            <IconActionButton
                                                onClick={onErrorClose}
                                                testId="btn-close-icon-container"
                                                ariaLabel="Close"
                                                className={PasscodePageTemplateStyles.closeButton}
                                                icon={<CrossIcon className={PasscodePageTemplateStyles.closeIcon}/>}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className={PasscodePageTemplateStyles.contentContainer}>
                            {content}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};