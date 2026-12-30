#import "@preview/clickworthy-resume:1.0.1": *

// One content source and one layout, compiled as short, two-page and extended PDFs.
// "two-page" is the short CV plus the projects marked includeInTwoPage.
#let data = json("../src/content.json")
#let version = sys.inputs.at("version", default: "short")
#let extended = version == "extended"
#let two-page = version == "two-page"
#let selected(entries) = entries.filter(entry =>
  extended or entry.at("cv", default: (:)).at("includeInShort", default: false)
)
#let bullets(points) = if points.len() > 0 { list(..points) }
#let short-points(entry, fallback) = entry.at("cv", default: (:)).at("shortPoints", default: fallback)
#let linked-title(entry) = {
  let url = entry.at("repo", default: none)
  if url == none { url = entry.at("link", default: none) }
  if url != none { link(url, entry.title) } else { entry.title }
}

#set page(paper: "a4")
#show: resume.with(
  author: data.profile.name,
  contacts: (
    link("mailto:" + data.profile.email, data.profile.email),
    link(data.profile.website, data.profile.website.replace("https://", "")),
    link(data.profile.github, data.profile.github.replace("https://", "")),
    // The full LinkedIn URL is too long to keep the contact line on one line.
    link(data.profile.linkedin, "LinkedIn"),
  ),
  theme-color: rgb("#26428b"),
  font: "New Computer Modern",
  // Slightly smaller text keeps the one-page CV on one page.
  font-size: if extended or two-page { 11pt } else { 10.5pt },
  lang: "en",
  margin: (top: 1cm, bottom: 1cm, left: 1cm, right: 1cm),
)

#set document(title: data.profile.name + if extended { " - Extended CV" } else if two-page { " - CV" } else { " - One-page CV" })
#set par(leading: 0.5em)

// A one-line profile, so the reader knows what I'm after before anything else.
#par(data.profile.cvSummary)

= Experience
#for entry in selected(data.experience) {
  block(breakable: false, exp(
    title: entry.role,
    organization: entry.org,
    date: entry.period,
    location: entry.location,
    details: bullets(if extended { entry.points } else { short-points(entry, entry.points) }),
  ))
}

= Education
#for entry in selected(data.education) {
  let degree = entry.degree.split(" | ")
  block(breakable: false, edu(
    institution: entry.institution,
    date: entry.period,
    location: entry.location,
    degrees: ((degree.first(), degree.slice(1).join(" | ")),),
    gpa: entry.at("highlight", default: "").replace("GPA: ", ""),
  ))
}

#let ctfs = selected(data.writeups)
#if ctfs.len() > 0 [
  = CTFs
  #for entry in ctfs {
    block(breakable: false, exp(
      title: if extended { link(entry.url, entry.title) } else { [#link(entry.url, entry.title) (#entry.category)] },
      organization: if extended { entry.category } else { "" },
      date: entry.period,
      details: bullets(if extended or two-page { entry.points } else { short-points(entry, entry.points) }),
    ))
  }
]

= Projects
#for entry in data.projects.filter(entry => {
  let cv = entry.at("cv", default: (:))
  extended or cv.at("includeInShort", default: false) or (two-page and cv.at("includeInTwoPage", default: false))
}) {
  block(breakable: false, exp(
    title: if extended { linked-title(entry) } else { [#linked-title(entry) (#entry.org)] },
    organization: if extended { entry.org } else { "" },
    date: entry.period,
    details: [
      #if extended {
        par(entry.summary)
        par(entry.detail)
        par([#strong[Stack:] #entry.stack.join(", ").])
      } else {
        let points = short-points(entry, (entry.summary,))
        let stack = "Stack: " + entry.at("cv", default: (:)).at("stack", default: entry.stack).join(", ") + "."
        if points.len() == 1 {
          bullets((points.first() + " " + stack,))
        } else {
          bullets(points + (stack,))
        }
      }
    ],
  ))
}

#let coursework = if two-page {
  data.universityProjects.filter(entry => entry.at("cv", default: (:)).at("includeInTwoPage", default: false))
} else { selected(data.universityProjects) }
#if coursework.len() > 0 [
  = University Projects
  #for entry in coursework {
    block(breakable: false, exp(
      title: linked-title(entry),
      organization: entry.team + " · " + entry.course,
      date: entry.period,
      details: [
        #bullets(if extended { entry.points } else { short-points(entry, entry.points) })
        #if extended {
          for paragraph in entry.at("detail", default: ()) { par(paragraph) }
        }
        #if extended and entry.at("video", default: none) != none {
          par(link("https://www.youtube.com/watch?v=" + entry.video.id, "Watch walkthrough"))
        }
      ],
    ))
  }
]

= Skills
#block(breakable: false, skills(data.skills.map(group => (group.label, group.items))))
