import { useEffect,useState } from "react";

function Leaderboard(){

 const [scores,setScores] = useState([])

 useEffect(()=>{

  fetch("http://localhost:5000/api/scores")
  .then(res=>res.json())
  .then(data=>setScores(data))

 },[])

 return(

  <div>

   <h2>Eco Leaderboard</h2>

   <ul>

    {scores.map((s,i)=>(
     <li key={i}>
      {s.user} - {s.score} points
     </li>
    ))}

   </ul>

  </div>

 )

}

export default Leaderboard