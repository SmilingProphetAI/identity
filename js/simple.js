// The Auth0 client, initialized in configureClient()
let auth0Client = null;

/**
 * Starts the authentication flow
 */
const login = async (targetUrl) => {
  try {
    console.log("Logging in", targetUrl);

    const options = {
      authorizationParams: {
        redirect_uri: window.location.origin + "/simple_callback.html"
      }
    };

    if (targetUrl) {
      options.appState = { targetUrl };
    }

    await auth0Client.loginWithRedirect(options);
  } catch (err) {
    console.log("Log in failed", err);
  }
};

/**
 * Executes the logout flow
 */
const logout = async () => {
  try {
    console.log("Logging out");
    await auth0Client.logout({
      logoutParams: {
        returnTo: window.location.origin + "/simple.html"
      }
    });
  } catch (err) {
    console.log("Log out failed", err);
  }
};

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

/**
 * Checks to see if the user is authenticated. If so, `fn` is executed. Otherwise, the user
 * is prompted to log in
 * @param {*} fn The function to execute if the user is logged in
 */
const requireAuth = async (fn, targetUrl) => {
  const isAuthenticated = await auth0Client.isAuthenticated();

  if (isAuthenticated) {
    return fn();
  }

  return login(targetUrl);
};

// Will run when page finishes loading
window.onload = async () => {
  await configureClient();

  const isAuthenticated = await auth0Client.isAuthenticated();

  if (isAuthenticated) {
    console.log("> User is authenticated");

    // display user's profile
    const user = await auth0Client.getUser();

    console.log("> User loaded: ", user);
    const userJson = JSON.stringify(
      user,
      null,
      2
    );
    document.getElementById("profile-data").innerText = userJson;

    document.querySelectorAll("pre code").forEach(hljs.highlightBlock);

    document.querySelectorAll(".profile-image").forEach((e) => (e.src = user.picture));
    document.querySelectorAll(".user-name").forEach((e) => (e.innerText = user.name));
    document.querySelectorAll(".user-email").forEach((e) => (e.innerText = user.email));

    // example of requesting the access token to pass as a Bearer for securing a backend API
    const accessToken = await auth0Client.getTokenSilently();
    document.getElementById("access-token").innerText = accessToken;
    console.log("> Access Token: " + accessToken);
    // example call to backend api
    // const result = await fetch('https://test.smilingprophet.ai/api', {
    //   method: 'GET',
    //   headers: {
    //     Authorization: 'Bearer ' + accessToken
    //   }
    // });
    // const data = await result.json();    

    // hide things designed for unauthenticated users / anonymous
    document.querySelectorAll(".auth-invisible").forEach((e) => e.classList.add("hidden"));
    // show things for authenticated users
    document.querySelectorAll(".auth-visible").forEach((e) => e.classList.remove("hidden"));
  } else {
    console.log("> User not authenticated");
    // login(); // automatically prompt user to login when not authenticated.

    // show elements for anonymous users
    document.querySelectorAll(".auth-invisible").forEach((e) => e.classList.remove("hidden"));
    // hide elements designed only for authenticated users
    document.querySelectorAll(".auth-visible").forEach((e) => e.classList.add("hidden"));
  }

};
