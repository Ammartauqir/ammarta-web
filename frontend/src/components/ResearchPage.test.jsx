import React from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ResearchPage from "./ResearchPage";
import AboutPage from "./AboutPage";
import { publishedWorks, scholarProfile, researchAward } from "../data/portfolio";

jest.mock("../context/AssistantContext", () => ({
  useAssistant: () => ({ openAssistant: jest.fn() }),
}));

test("the research record connects four works to their sources and the team award to IEEE", () => {
  render(<MemoryRouter><ResearchPage /></MemoryRouter>);
  const section = within(screen.getByRole("region", { name: "Publications" }));
  expect(section.getAllByRole("listitem")).toHaveLength(4);
  for (const paper of publishedWorks) {
    expect(section.getByRole("link", { name: paper.title })).toHaveAttribute("href", paper.url);
  }
  expect(section.queryByText(/ICRA/)).not.toBeInTheDocument();
  expect(section.getByRole("link", { name: "Google Scholar" })).toHaveAttribute("href", scholarProfile);
  expect(section.getByRole("link", { name: "Download BibTeX" })).toHaveAttribute("download");
  const award = within(screen.getByRole("complementary", { name: researchAward.competition }));
  expect(award.getByText(/Our TU Dortmund team/)).toBeInTheDocument();
  expect(award.getByRole("link")).toHaveAttribute("href", researchAward.url);
});

test("the About page keeps the ICRA submission outside its published list", () => {
  render(<MemoryRouter><AboutPage /></MemoryRouter>);
  const papers = screen.getByRole("link", { name: /Design of an Autonomous Surveillance/ });
  expect(papers.getAttribute("href")).toContain("pu.edu.pk/");
  expect(screen.getByText(/2017 · Journal of Quality and Technology Management/)).toBeInTheDocument();
  expect(screen.getByText(/publication status not confirmed/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /IEEE award listing/ })).toHaveAttribute("href", researchAward.url);
});
