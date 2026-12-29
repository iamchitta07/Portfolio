import { project } from "@/config/project";

export default function Home() {
  return (
    <main>
      <svg aria-hidden="true" viewBox="0 0 360 165" width="360">
        <circle cx="180" cy="81" r="67" fill="#efa343" />
        <path fill="#f9edda" d="M80 62h82l-8 3H80zm112 22h95v4h-88z" />
        <path
          fill="#d98653"
          d="M22 134l58-23 16-31 22-1 6 28 42 14 44-17 8-45 9-5 3-13h36l4 31 8 6 5 30 53 26z"
        />
        <path
          fill="#ad5031"
          d="M180 123l53-23 7-40 12-2 2-17h12l4 31 8 6 5 30 53 26zM25 134l75-25 5-29 13-1 6 28 42 14 31 14z"
        />
        <path fill="#713d30" d="M4 135Q70 107 165 130T356 135Q280 151 190 145T4 135" />
        <path
          stroke="#225953"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
          d="M80 131V56m0 48q-19 0-19-15V76m19 13q15 0 15-13V66"
        />
        <path
          stroke="#713d30"
          strokeWidth="3"
          fill="none"
          d="M124 39q8 0 11 6 4-6 12-6m-41-12q6 0 8 4 3-4 8-4"
        />
      </svg>
      <h1>{project.title}</h1>
      <p>{project.description}</p>
      <small>Project Foundation</small>
    </main>
  );
}
