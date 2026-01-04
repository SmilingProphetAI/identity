/**
 * Retrieves the auth configuration from the server
 */
const fetchAuthConfig = () => fetch("./auth_config.json");

/**
 * Initializes the Auth0 client
 */
const configureClient = async () => {
    const response = await fetchAuthConfig();
    const config = await response.json();

    auth0Client = await auth0.createAuth0Client({
        domain: config.domain,
        clientId: config.clientId,
        cacheLocation: 'localstorage',
        useRefreshTokens: true
    });
};

// Will run when page finishes loading
window.onload = async () => {
    await configureClient();

    const isAuthenticated = await auth0Client.isAuthenticated();

    if (isAuthenticated) {
        console.log("> User is authenticated will redirect back to simple.html");
    } else {
        console.log("> User not authenticated, parsing redirect");
        try {
            const result = await auth0Client.handleRedirectCallback();

            if (result.appState && result.appState.targetUrl) {
                showContentFromUrl(result.appState.targetUrl);
            }

            console.log("Logged in!");
        } catch (err) {
            console.log("Error parsing redirect:", err);
        }
    }
    console.log("Redirecting back to initial page.");
    window.location.replace("/simple.html"); // this could be extracted from previous state

};