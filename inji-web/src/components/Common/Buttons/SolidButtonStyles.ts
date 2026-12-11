export const SolidButtonStyles = {
    baseStyles: "w-full text-center items-center flex-wrap min-w-0 text-iw-text font-bold px-6 py-2 shadow text-white mr-1 rounded-lg",
    /** Google-specific overrides applied on top of SolidButton to keep the Google sign-in look. */
    googleSignIn:
        "border border-[#dee0e6] !shadow-none !px-4 !mr-0 text-[16px] leading-[24px] break-words",
    /** While redirecting to Google: keep the solid #E64E4E hover color (no gray disabled state). */
    googleSignInLoading:
        "!bg-none !bg-[#E64E4E] !cursor-wait",
};
