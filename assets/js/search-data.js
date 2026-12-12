// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "About",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-about",
          title: "About",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/";
          },
        },{id: "nav-projects",
          title: "Projects",
          description: "Research projects in image restoration, motion deblurring and controllable lighting by Jue Gong and collaborators.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-publications",
          title: "Publications",
          description: "Papers by Jue Gong, grouped by year. Preprints appear first, followed by peer-reviewed papers in order of acceptance.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-news",
          title: "News",
          description: "Papers, datasets and code releases from Jue Gong and collaborators.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/news/";
          },
        },{id: "nav-resources",
          title: "Resources",
          description: "Code resources and additional links.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/other/";
          },
        },];
