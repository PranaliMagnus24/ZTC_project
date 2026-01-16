<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ZTC/Login</title>

    <!-- Bootstrap CSS -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">

    <style>
        body {
            background-color: #808285;
        }

        .btn-color {
            background-color: #0e1c36;
            color: #fff;
        }

        .btn-color:hover {
            background-color: #162b57;
            color: #fff;
        }

        .profile-image-pic {
            height: 180px;
            width: 180px;
            object-fit: cover;
        }

        .cardbody-color {
            background-color: #ebf2fa;
        }

        a {
            text-decoration: none;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-md-5">
                <h2 class="text-center text-dark mt-5">Sign In</h2>
                <div class="card shadow-lg border-0">
                    <form class="card-body cardbody-color p-4" action="{{ route('login') }}" method="POST">
                        @csrf
                        <div class="text-center mb-4">
                            <img src="{{ asset('upload/profile/dummy-profile.jpg') }}"
                                class="img-fluid profile-image-pic img-thumbnail rounded-circle" alt="profile">
                        </div>

                        <div class="mb-3">
                            <input type="text" class="form-control" id="username" placeholder="Email" name="email"
                                value="{{ old('email') }}">
                            @error('email')
                                <span class="text-danger">{{ $message }}</span>
                            @enderror
                        </div>

                        <div class="mb-4">
                            <input type="password" class="form-control" id="password" placeholder="Password"
                                name="password" value="{{ old('password') }}">
                            @error('password')
                                <span class="text-danger">{{ $message }}</span>
                            @enderror
                        </div>

                        <div class="d-grid mb-4">
                            <button type="submit" class="btn btn-color">Login</button>
                        </div>
                        @if (Route::has('password.request'))
                            <div class="text-dark">
                                <a class="underline text-sm text-gray-600 hover:text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    href="{{ route('password.request') }}">
                                    Forgot Password
                                </a>
                            </div>
                        @endif
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
</body>

</html>