import {Link} from "react-router-dom"
import "../App.css";
export default function Home(){

 return(

  <div className="home">

   <h1>EcoTracker</h1>

   <p>Help keep the planet clean</p>

   <div className="buttons">

    <Link to="/register">
     <button>Register</button>
    </Link>

    <Link to="/login">
     <button>Login</button>
    </Link>

   </div>

  </div>

 )

}